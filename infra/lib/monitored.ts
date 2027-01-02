/**
 * @file The parts of an environment that monitoring looks at, and the measurement that the alarms
 * and the dashboard share.
 */

import { Duration } from 'aws-cdk-lib';
import { Distribution } from 'aws-cdk-lib/aws-cloudfront';
import { MathExpression } from 'aws-cdk-lib/aws-cloudwatch';
import { FargateService } from 'aws-cdk-lib/aws-ecs';
import {
  ApplicationLoadBalancer,
  ApplicationTargetGroup,
  HttpCodeElb,
  HttpCodeTarget,
} from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import { IDatabaseInstance } from 'aws-cdk-lib/aws-rds';

/** What the alarms and the dashboard look at. */
export interface Monitored {
  distribution: Distribution;
  loadBalancer: ApplicationLoadBalancer;
  targets: ApplicationTargetGroup;
  service: FargateService;
  database: IDatabaseInstance;
}

/**
 * Counts failed requests: those the API answered with an error, and those it didn't answer.
 *
 * @param monitored - The API's load balancer and its targets.
 * @returns The number in each five minutes.
 */
export const serverErrors = ({ loadBalancer, targets }: Pick<Monitored, 'loadBalancer' | 'targets'>): MathExpression =>
  new MathExpression({
    label: 'Failed requests',
    expression: 'FILL(answered, 0) + FILL(unanswered, 0)',
    usingMetrics: {
      answered: targets.metrics.httpCodeTarget(HttpCodeTarget.TARGET_5XX_COUNT),
      unanswered: loadBalancer.metrics.httpCodeElb(HttpCodeElb.ELB_5XX_COUNT),
    },
    period: Duration.minutes(5),
  });
