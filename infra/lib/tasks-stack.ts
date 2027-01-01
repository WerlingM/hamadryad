/**
 * @file The ECS cluster, the app's database login, and the task for one-off database work:
 * migrations, creating that login, and loading the plant catalog. Deployed before the API, so a
 * release's migrations can be checked and applied before its API starts.
 */

import { CfnOutput, CfnParameter, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { IRepository } from 'aws-cdk-lib/aws-ecr';
import {
  Cluster,
  ContainerImage,
  CpuArchitecture,
  FargateTaskDefinition,
  LogDriver,
  OperatingSystemFamily,
  Secret as EcsSecret,
} from 'aws-cdk-lib/aws-ecs';
import { IVpc } from 'aws-cdk-lib/aws-ec2';
import { LogGroup } from 'aws-cdk-lib/aws-logs';
import { DatabaseInstance } from 'aws-cdk-lib/aws-rds';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';

/** The app's own database login. It can change data but not the schema. */
const appLogin = 'hamadryad_app';

/** Size and platform of every task. ARM costs about a fifth less than Intel. */
export const taskSize = {
  cpu: 256,
  memoryLimitMiB: 512,
  runtimePlatform: { cpuArchitecture: CpuArchitecture.ARM64, operatingSystemFamily: OperatingSystemFamily.LINUX },
};

/**
 * Adds a parameter for the image to run. A deployment that leaves it out keeps the current image.
 *
 * @param stack - Stack that runs the image.
 * @returns The tag, which is the release's commit SHA.
 */
export const imageTag = (stack: Stack): string =>
  new CfnParameter(stack, 'ImageTag', {
    description: 'Tag of the API image to run',
    allowedPattern: '[0-9a-f]{7,40}(-[0-9a-z]+)?',
  }).valueAsString;

export interface TasksStackProps extends StackProps {
  vpc: IVpc;
  repository: IRepository;
  database: DatabaseInstance;
  logRetentionDays: number;
}

/** One-off tasks, and what they share with the API. */
export class TasksStack extends Stack {
  readonly cluster: Cluster;
  /** The app's database login, as { username, password }. */
  readonly appLoginSecret: Secret;

  /**
   * Creates the cluster, the login's password and the task definition.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, network, image registry, database and log retention.
   */
  constructor(scope: Construct, id: string, props: TasksStackProps) {
    super(scope, id, props);
    const { database } = props;

    this.cluster = new Cluster(this, 'Cluster', { clusterName: 'hamadryad', vpc: props.vpc });
    this.appLoginSecret = new Secret(this, 'AppLogin', {
      description: "The app's database login. After changing it, run the appLogin task, then restart the API",
      generateSecretString: {
        secretStringTemplate: JSON.stringify({ username: appLogin }),
        generateStringKey: 'password',
        passwordLength: 40,
        excludePunctuation: true,
      },
    });

    const task = new FargateTaskDefinition(this, 'DatabaseTask', { ...taskSize, family: 'hamadryad-database' });
    task.addContainer('task', {
      image: ContainerImage.fromEcrRepository(props.repository, imageTag(this)),
      // Replaced by scripts/run-task.sh. On its own, the task only reports.
      command: ['node', 'dist/cli/migrate.js', 'status'],
      environment: { DB_HOST: database.dbInstanceEndpointAddress, APP_DB_USER: appLogin },
      secrets: {
        // The main login, which can change the schema. Read at start, as RDS replaces it every week.
        DB_USER: EcsSecret.fromSecretsManager(database.secret!, 'username'),
        DB_PASSWORD: EcsSecret.fromSecretsManager(database.secret!, 'password'),
        APP_DB_PASSWORD: EcsSecret.fromSecretsManager(this.appLoginSecret, 'password'),
      },
      logging: LogDriver.awsLogs({
        streamPrefix: 'database',
        logGroup: new LogGroup(this, 'Logs', {
          logGroupName: '/hamadryad/tasks',
          retention: props.logRetentionDays,
          removalPolicy: RemovalPolicy.DESTROY,
        }),
      }),
    });

    new CfnOutput(this, 'TaskFamily', { value: task.family });
  }
}
