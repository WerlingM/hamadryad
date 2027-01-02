/**
 * @file Alerts for one environment: the SNS topic that emails them, and notices when email the app
 * sends bounces, is reported as spam or is rejected. Later alarms use the same topic.
 */

import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib';
import { Alarm, ComparisonOperator, Metric, TreatMissingData } from 'aws-cdk-lib/aws-cloudwatch';
import { SnsAction } from 'aws-cdk-lib/aws-cloudwatch-actions';
import { PolicyStatement, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { ConfigurationSet, EmailSendingEvent, EventDestination } from 'aws-cdk-lib/aws-ses';
import { Subscription, SubscriptionProtocol, Topic } from 'aws-cdk-lib/aws-sns';
import { Construct } from 'constructs';

export interface AlertsStackProps extends StackProps {
  alertEmail: string;
}

/** AWS reviews accounts at a 5% bounce rate or 0.1% complaint rate; these leave time to act first. */
const reputationLimits = [
  { id: 'BounceRate', metricName: 'Reputation.BounceRate', threshold: 0.03 },
  { id: 'ComplaintRate', metricName: 'Reputation.ComplaintRate', threshold: 0.0005 },
];

/** The alert topic and the email delivery alerts. */
export class AlertsStack extends Stack {
  /** Every email the app sends names this set, which is what makes SES report failures. */
  readonly configurationSet: ConfigurationSet;
  /** Where every alarm is sent. */
  readonly topic: Topic;

  /**
   * Creates the topic, its subscription, the SES configuration set and the reputation alarms.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties and the address that gets alerts, which must confirm by email.
   */
  constructor(scope: Construct, id: string, props: AlertsStackProps) {
    super(scope, id, props);

    const topic = new Topic(this, 'Alerts', { displayName: 'Hamadryad alerts', enforceSSL: true });
    // Adding any policy replaces SNS's default one, which is what normally lets alarms publish.
    topic.addToResourcePolicy(
      new PolicyStatement({
        sid: 'AllowAlarms',
        principals: [new ServicePrincipal('cloudwatch.amazonaws.com')],
        actions: ['sns:Publish'],
        resources: [topic.topicArn],
        conditions: { StringEquals: { 'aws:SourceAccount': this.account } },
      }),
    );
    // Created directly because addSubscription() would name it after the address, which deployment logs show.
    new Subscription(this, 'AlertEmail', {
      topic,
      protocol: SubscriptionProtocol.EMAIL,
      endpoint: props.alertEmail,
    });

    this.configurationSet = new ConfigurationSet(this, 'Email', {
      configurationSetName: 'hamadryad',
      reputationMetrics: true,
    });
    this.configurationSet.addEventDestination('Failures', {
      destination: EventDestination.snsTopic(topic),
      events: [EmailSendingEvent.BOUNCE, EmailSendingEvent.COMPLAINT, EmailSendingEvent.REJECT],
    });

    for (const { id: name, metricName, threshold } of reputationLimits) {
      new Alarm(this, name, {
        alarmDescription: 'Too much of our email is failing. AWS may pause sending if it continues.',
        metric: new Metric({ namespace: 'AWS/SES', metricName, statistic: 'Maximum', period: Duration.hours(1) }),
        threshold,
        comparisonOperator: ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        evaluationPeriods: 1,
        treatMissingData: TreatMissingData.IGNORE,
      }).addAlarmAction(new SnsAction(topic));
    }

    this.topic = topic;

    new CfnOutput(this, 'AlertTopicArn', { value: topic.topicArn });
  }
}
