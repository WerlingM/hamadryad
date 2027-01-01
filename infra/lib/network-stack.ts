/**
 * @file Private network for one environment: a VPC across two availability zones, outbound
 * internet access through NAT, and the security group the API's tasks run in.
 */

import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import {
  FlowLogDestination,
  FlowLogTrafficType,
  GatewayVpcEndpointAwsService,
  IpAddresses,
  SecurityGroup,
  SubnetType,
  Vpc,
} from 'aws-cdk-lib/aws-ec2';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { region } from '../config/settings';

export interface NetworkStackProps extends StackProps {
  cidr: string;
  logBucket: IBucket;
}

/** The VPC that everything except S3, CloudFront and Cognito runs in. */
export class NetworkStack extends Stack {
  readonly vpc: Vpc;
  /** Attached to the API's tasks, including one-off ones. Only this group can reach the database. */
  readonly apiSecurityGroup: SecurityGroup;

  /**
   * The zones to use. Named here because CDK would otherwise look them up in AWS, which the
   * credential-free CI can't do. Both support the planned CloudFront VPC origin.
   *
   * @returns Two zone names.
   */
  override get availabilityZones(): string[] {
    return [`${region}a`, `${region}b`];
  }

  /**
   * Creates the VPC, its flow logs and S3 endpoint, and the API's security group.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, the address range and the bucket for flow logs.
   */
  constructor(scope: Construct, id: string, props: NetworkStackProps) {
    super(scope, id, props);

    this.vpc = new Vpc(this, 'Vpc', {
      ipAddresses: IpAddresses.cidr(props.cidr),
      maxAzs: 2,
      natGateways: 1,
      subnetConfiguration: [
        { name: 'public', subnetType: SubnetType.PUBLIC, cidrMask: 24, mapPublicIpOnLaunch: false },
        { name: 'private', subnetType: SubnetType.PRIVATE_WITH_EGRESS, cidrMask: 20 },
        { name: 'isolated', subnetType: SubnetType.PRIVATE_ISOLATED, cidrMask: 24 },
      ],
      // Free, and keeps photo traffic off the NAT gateway, which charges by the gigabyte.
      gatewayEndpoints: { S3: { service: GatewayVpcEndpointAwsService.S3 } },
    });

    this.vpc.addFlowLog('FlowLog', {
      destination: FlowLogDestination.toS3(props.logBucket, 'vpc-flow-logs'),
      trafficType: FlowLogTrafficType.ALL,
    });

    this.apiSecurityGroup = new SecurityGroup(this, 'Api', {
      vpc: this.vpc,
      description: 'API tasks',
    });

    new CfnOutput(this, 'ApiSecurityGroupId', { value: this.apiSecurityGroup.securityGroupId });
    new CfnOutput(this, 'PrivateSubnetIds', {
      value: this.vpc.privateSubnets.map((subnet) => subnet.subnetId).join(','),
    });
  }
}
