/**
 * @file The API: an ECS service behind a load balancer that has no public address. Only CloudFront
 * can reach the load balancer, and only the load balancer can reach the API.
 */

import { CfnOutput, Duration, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { ICertificate } from 'aws-cdk-lib/aws-certificatemanager';
import { ISecurityGroup, IVpc, CfnSecurityGroupIngress, Peer, Port, SecurityGroup, SubnetType } from 'aws-cdk-lib/aws-ec2';
import { IRepository } from 'aws-cdk-lib/aws-ecr';
import {
  ContainerImage,
  FargateService,
  FargateTaskDefinition,
  ICluster,
  LogDriver,
  Secret as EcsSecret,
} from 'aws-cdk-lib/aws-ecs';
import {
  ApplicationLoadBalancer,
  ApplicationProtocol,
  ApplicationTargetGroup,
  SslPolicy,
  TargetType,
} from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import { LogGroup } from 'aws-cdk-lib/aws-logs';
import { IDatabaseInstance } from 'aws-cdk-lib/aws-rds';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { ISecret, Secret } from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';
import { imageTag, taskSize } from './tasks-stack';

/** AWS's list of CloudFront's addresses, in us-east-1. */
const cloudFrontPrefixList = 'pl-3b927c52';
const port = 3001;

export interface ServiceStackProps extends StackProps {
  domain: string;
  vpc: IVpc;
  /** The group the database accepts connections from. */
  apiSecurityGroup: ISecurityGroup;
  cluster: ICluster;
  repository: IRepository;
  database: IDatabaseInstance;
  appLoginSecret: ISecret;
  photoBucket: IBucket;
  logBucket: IBucket;
  certificate: ICertificate;
  signIn: { userPoolId: string; clientId: string; clientSecret: ISecret; url: string };
  logRetentionDays: number;
}

/** The running API. */
export class ServiceStack extends Stack {
  readonly loadBalancer: ApplicationLoadBalancer;
  readonly service: FargateService;
  readonly targets: ApplicationTargetGroup;

  /**
   * Creates the load balancer, the task definition and the service.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, and everything the API connects to.
   */
  constructor(scope: Construct, id: string, props: ServiceStackProps) {
    super(scope, id, props);
    const { vpc, signIn } = props;

    // Imported as unchangeable, so CDK can't add rules to the network stack that point back here.
    const apiGroup = SecurityGroup.fromSecurityGroupId(this, 'ApiGroup', props.apiSecurityGroup.securityGroupId, {
      mutable: false,
    });
    const balancerGroup = new SecurityGroup(this, 'BalancerGroup', {
      vpc,
      description: 'API load balancer',
      allowAllOutbound: false,
    });
    balancerGroup.addIngressRule(Peer.prefixList(cloudFrontPrefixList), Port.tcp(443), 'CloudFront');
    balancerGroup.addEgressRule(apiGroup, Port.tcp(port), 'API tasks');
    new CfnSecurityGroupIngress(this, 'BalancerToApi', {
      groupId: apiGroup.securityGroupId,
      sourceSecurityGroupId: balancerGroup.securityGroupId,
      ipProtocol: 'tcp',
      fromPort: port,
      toPort: port,
      description: 'API load balancer',
    });

    this.loadBalancer = new ApplicationLoadBalancer(this, 'Balancer', {
      vpc,
      vpcSubnets: { subnetType: SubnetType.PRIVATE_WITH_EGRESS },
      internetFacing: false,
      securityGroup: balancerGroup,
      dropInvalidHeaderFields: true,
    });
    this.loadBalancer.logAccessLogs(props.logBucket, 'load-balancer');

    const signingKey = new Secret(this, 'PhotoSigningKey', {
      description: 'Key that signs photo links. Changing it breaks links in pages already open',
      generateSecretString: { passwordLength: 64, excludePunctuation: true },
    });

    const task = new FargateTaskDefinition(this, 'Task', { ...taskSize, family: 'hamadryad-api' });
    task.addContainer('api', {
      image: ContainerImage.fromEcrRepository(props.repository, imageTag(this)),
      portMappings: [{ containerPort: port }],
      readonlyRootFilesystem: true,
      environment: {
        APP_ORIGIN: `https://${props.domain}`,
        // CloudFront and the load balancer each add an address to X-Forwarded-For.
        TRUST_PROXY: '2',
        AWS_REGION: this.region,
        PHOTO_STORAGE: 's3',
        PHOTO_BUCKET: props.photoBucket.bucketName,
        DB_HOST: props.database.dbInstanceEndpointAddress,
        COGNITO_USER_POOL_ID: signIn.userPoolId,
        COGNITO_CLIENT_ID: signIn.clientId,
        COGNITO_SIGN_IN_URL: signIn.url,
      },
      secrets: {
        DB_USER: EcsSecret.fromSecretsManager(props.appLoginSecret, 'username'),
        DB_PASSWORD: EcsSecret.fromSecretsManager(props.appLoginSecret, 'password'),
        COGNITO_CLIENT_SECRET: EcsSecret.fromSecretsManager(signIn.clientSecret),
        PHOTO_SIGNING_KEY: EcsSecret.fromSecretsManager(signingKey),
      },
      logging: LogDriver.awsLogs({
        streamPrefix: 'api',
        logGroup: new LogGroup(this, 'Logs', {
          logGroupName: '/hamadryad/api',
          retention: props.logRetentionDays,
          removalPolicy: RemovalPolicy.DESTROY,
        }),
      }),
    });
    // Includes listing, without which S3 reports a missing photo as "access denied".
    props.photoBucket.grantRead(task.taskRole);
    props.photoBucket.grantPut(task.taskRole);
    props.photoBucket.grantDelete(task.taskRole);

    const service = new FargateService(this, 'Service', {
      serviceName: 'api',
      cluster: props.cluster,
      taskDefinition: task,
      desiredCount: 1,
      // A new task must be healthy before the old one stops.
      minHealthyPercent: 100,
      maxHealthyPercent: 200,
      circuitBreaker: { rollback: true },
      securityGroups: [apiGroup],
      vpcSubnets: { subnetType: SubnetType.PRIVATE_WITH_EGRESS },
      healthCheckGracePeriod: Duration.minutes(2),
    });

    const targets = new ApplicationTargetGroup(this, 'Targets', {
      vpc,
      port,
      protocol: ApplicationProtocol.HTTP,
      targetType: TargetType.IP,
      targets: [service],
      deregistrationDelay: Duration.seconds(30),
      healthCheck: {
        path: '/health',
        interval: Duration.seconds(30),
        timeout: Duration.seconds(5),
        healthyThresholdCount: 2,
        // Five minutes, because /health also fails while the database restarts, and replacing the
        // task wouldn't help.
        unhealthyThresholdCount: 10,
      },
    });
    this.loadBalancer.addListener('Https', {
      port: 443,
      open: false,
      certificates: [props.certificate],
      sslPolicy: SslPolicy.RECOMMENDED_TLS,
      defaultTargetGroups: [targets],
    });

    this.service = service;
    this.targets = targets;

    new CfnOutput(this, 'ServiceName', { value: service.serviceName });
  }
}
