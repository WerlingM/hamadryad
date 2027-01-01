/**
 * @file PostgreSQL database for one environment. It sits in subnets with no internet route,
 * accepts only TLS connections from the API, and keeps its password in Secrets Manager.
 */

import { CfnOutput, Duration, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { InstanceType, ISecurityGroup, IVpc, Port, SecurityGroup, SubnetType } from 'aws-cdk-lib/aws-ec2';
import {
  Credentials,
  DatabaseInstance,
  DatabaseInstanceEngine,
  ParameterGroup,
  PostgresEngineVersion,
  StorageType,
} from 'aws-cdk-lib/aws-rds';
import { Construct } from 'constructs';
import { DatabaseConfig } from '../config/environments';

export interface DatabaseStackProps extends StackProps {
  config: DatabaseConfig;
  vpc: IVpc;
  /** The only security group that can connect. */
  clientSecurityGroup: ISecurityGroup;
}

/** The database. PostGIS comes with RDS; the app's first migration turns it on. */
export class DatabaseStack extends Stack {
  readonly database: DatabaseInstance;

  /**
   * Creates the database, its parameter group and its security group.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, sizing and backup settings, the network and who can connect.
   */
  constructor(scope: Construct, id: string, props: DatabaseStackProps) {
    super(scope, id, props);
    const { config, vpc } = props;

    const securityGroup = new SecurityGroup(this, 'SecurityGroup', {
      vpc,
      description: 'Database',
      allowAllOutbound: false,
    });
    securityGroup.addIngressRule(props.clientSecurityGroup, Port.tcp(5432), 'API tasks');

    // The major version only, so automatic minor upgrades don't conflict with this code.
    const engine = DatabaseInstanceEngine.postgres({ version: PostgresEngineVersion.VER_16 });

    const database = new DatabaseInstance(this, 'Database', {
      engine,
      vpc,
      vpcSubnets: { subnetType: SubnetType.PRIVATE_ISOLATED },
      securityGroups: [securityGroup],
      publiclyAccessible: false,
      instanceType: new InstanceType(config.instanceType),
      multiAz: config.multiAz,
      databaseName: 'hamadryad',
      credentials: Credentials.fromUsername('hamadryad'),
      manageMasterUserPassword: true,
      parameterGroup: new ParameterGroup(this, 'Parameters', {
        engine,
        parameters: { 'rds.force_ssl': '1' },
      }),
      storageType: StorageType.GP3,
      storageEncrypted: true,
      allocatedStorage: 20,
      maxAllocatedStorage: 100,
      backupRetention: Duration.days(config.backupRetentionDays),
      autoMinorVersionUpgrade: true,
      // UTC: the early morning in Virginia.
      preferredBackupWindow: '07:00-08:00',
      preferredMaintenanceWindow: 'sun:08:30-sun:09:30',
      deletionProtection: config.deletionProtection,
      removalPolicy: RemovalPolicy.SNAPSHOT,
    });

    this.database = database;

    new CfnOutput(this, 'DatabaseEndpoint', { value: database.dbInstanceEndpointAddress });
    new CfnOutput(this, 'DatabaseSecretArn', { value: database.secret!.secretArn });
  }
}
