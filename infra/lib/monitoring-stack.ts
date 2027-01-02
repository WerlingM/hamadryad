/**
 * @file Watches a running environment: a check from several places that the public site answers,
 * and alarms on the API and database. Every alarm emails when it starts and when it's over.
 */

import { Duration, Size, Stack, StackProps } from 'aws-cdk-lib';
import {
  Alarm,
  ComparisonOperator,
  CreateAlarmOptions,
  IMetric,
  MathExpression,
  Metric,
  TreatMissingData,
} from 'aws-cdk-lib/aws-cloudwatch';
import { SnsAction } from 'aws-cdk-lib/aws-cloudwatch-actions';
import { IDatabaseInstance } from 'aws-cdk-lib/aws-rds';
import { HealthCheck, HealthCheckType } from 'aws-cdk-lib/aws-route53';
import { ITopic } from 'aws-cdk-lib/aws-sns';
import { Construct } from 'constructs';
import { Monitored, serverErrors } from './monitored';
import { createDashboard } from './monitoring-dashboard';

export interface MonitoringStackProps extends StackProps, Monitored {
  domain: string;
  /** Where alarms are sent. */
  topic: ITopic;
}

/** Where the site is checked from. Route 53 needs at least three places. */
const checkedFrom = ['us-east-1', 'us-west-2', 'eu-west-1'];

/** The site check, the alarms and the dashboard. */
export class MonitoringStack extends Stack {
  private readonly action: SnsAction;
  private readonly alarms: Alarm[] = [];

  /**
   * Creates the site check, the alarms and the dashboard.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, what to watch and where to send alarms.
   */
  constructor(scope: Construct, id: string, props: MonitoringStackProps) {
    super(scope, id, props);
    this.action = new SnsAction(props.topic);

    this.watchSite(props.domain);
    this.watchApi(props);
    this.watchDatabase(props.database);
    createDashboard(this, props, this.alarms);
  }

  /**
   * Checks the public address, through CloudFront, every 30 seconds.
   *
   * @param domain - The site's domain.
   */
  private watchSite(domain: string): void {
    const check = new HealthCheck(this, 'SiteCheck', {
      type: HealthCheckType.HTTPS,
      fqdn: domain,
      port: 443,
      resourcePath: '/health',
      enableSNI: true,
      requestInterval: Duration.seconds(30),
      failureThreshold: 3,
      regions: checkedFrom,
    });
    this.alarm('SiteDown', 'The site or its database has stopped answering.', {
      metric: new Metric({
        namespace: 'AWS/Route53',
        metricName: 'HealthCheckStatus',
        dimensionsMap: { HealthCheckId: check.healthCheckId },
        statistic: 'Minimum',
        period: Duration.minutes(1),
      }),
      threshold: 1,
      comparisonOperator: ComparisonOperator.LESS_THAN_THRESHOLD,
      evaluationPeriods: 2,
      treatMissingData: TreatMissingData.BREACHING,
    });
  }

  /**
   * Watches for a missing API, failing requests and a lack of memory.
   *
   * @param monitored - The API's load balancer and service.
   */
  private watchApi({ loadBalancer, targets, service }: Monitored): void {
    // With no copies at all, AWS stops publishing the count. Left as a gap, the alarm would go on
    // using the last healthy readings, so gaps count as zero.
    this.alarm('NoHealthyApi', 'No copy of the API is running and healthy.', {
      metric: new MathExpression({
        expression: 'FILL(healthy, 0)',
        usingMetrics: { healthy: targets.metrics.healthyHostCount({ statistic: 'Minimum' }) },
        period: Duration.minutes(1),
      }),
      threshold: 1,
      comparisonOperator: ComparisonOperator.LESS_THAN_THRESHOLD,
      evaluationPeriods: 3,
      treatMissingData: TreatMissingData.BREACHING,
    });
    this.alarm('ApiErrors', 'The API is failing requests. Its log has the details.', {
      metric: serverErrors({ loadBalancer, targets }),
      threshold: 5,
      comparisonOperator: ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      evaluationPeriods: 1,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    });
    this.sustained('ApiMemory', 'The API is close to running out of memory.', service.metricMemoryUtilization(), 85);
  }

  /**
   * Watches the database's processor, storage and connections.
   *
   * @param database - The database.
   */
  private watchDatabase(database: IDatabaseInstance): void {
    this.sustained('DatabaseCpu', "The database's processor is nearly fully used.", database.metricCPUUtilization(), 80);
    // The smaller size, dev's, accepts about 80. The API normally holds under 10.
    this.sustained('DatabaseConnections', 'The database is close to its limit of connections.', database.metricDatabaseConnections(), 60);
    // At about this point AWS adds space by itself, so staying below it means that isn't working.
    this.alarm('DatabaseStorage', 'The database is running out of storage.', {
      metric: database.metricFreeStorageSpace({ statistic: 'Minimum' }),
      threshold: Size.gibibytes(2).toBytes(),
      comparisonOperator: ComparisonOperator.LESS_THAN_THRESHOLD,
      evaluationPeriods: 6,
    });
  }

  /**
   * Adds an alarm for a measurement that stays high for 15 minutes.
   *
   * @param id - Name of the alarm.
   * @param description - What's wrong, for the email.
   * @param metric - Measurement to watch, averaged over five minutes.
   * @param threshold - Highest normal value.
   */
  private sustained(id: string, description: string, metric: IMetric, threshold: number): void {
    this.alarm(id, description, {
      metric,
      threshold,
      comparisonOperator: ComparisonOperator.GREATER_THAN_THRESHOLD,
      evaluationPeriods: 3,
    });
  }

  /**
   * Adds an alarm that emails when it starts and when it's over.
   *
   * @param id - Name of the alarm.
   * @param description - What's wrong, for the email.
   * @param options - What to measure and when to raise it.
   */
  private alarm(id: string, description: string, options: CreateAlarmOptions & { metric: IMetric }): void {
    const alarm = new Alarm(this, id, { alarmName: `hamadryad-${id}`, alarmDescription: description, ...options });
    alarm.addAlarmAction(this.action);
    alarm.addOkAction(this.action);
    this.alarms.push(alarm);
  }
}
