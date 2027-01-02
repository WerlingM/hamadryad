/**
 * @file The CloudWatch dashboard for an environment: the state of its alarms, then traffic, errors,
 * response times, the API and the database.
 */

import { Stack } from 'aws-cdk-lib';
import {
  Alarm,
  AlarmStatusWidget,
  Dashboard,
  GraphWidget,
  IMetric,
  Metric,
  PeriodOverride,
} from 'aws-cdk-lib/aws-cloudwatch';
import { Monitored, serverErrors } from './monitored';

/**
 * Describes one graph, a third of the dashboard wide.
 *
 * @param title - Title shown above it.
 * @param left - Measurements against the left axis.
 * @param right - Measurements with a different unit, against the right axis.
 * @returns The graph.
 */
const graph = (title: string, left: IMetric[], right: IMetric[] = []) =>
  new GraphWidget({ title, left, right, width: 8, leftYAxis: { min: 0 }, rightYAxis: { min: 0 } });

/**
 * Creates the dashboard.
 *
 * @param stack - Stack to add it to.
 * @param monitored - What to show.
 * @param alarms - Alarms to show the state of.
 */
export function createDashboard(stack: Stack, monitored: Monitored, alarms: Alarm[]): void {
  const { distribution, loadBalancer, targets, service, database } = monitored;
  // CloudFront only publishes under Region=Global, which the distribution's own metrics leave out.
  const visits = new Metric({
    namespace: 'AWS/CloudFront',
    metricName: 'Requests',
    dimensionsMap: { DistributionId: distribution.distributionId, Region: 'Global' },
    statistic: 'Sum',
    label: 'Requests',
  });
  const blocked = new Metric({
    namespace: 'AWS/WAFV2',
    metricName: 'BlockedRequests',
    dimensionsMap: { WebACL: 'hamadryad', Rule: 'ALL' },
    statistic: 'Sum',
    label: 'Blocked by the firewall',
  });

  new Dashboard(stack, 'Dashboard', {
    dashboardName: 'hamadryad',
    periodOverride: PeriodOverride.AUTO,
    widgets: [
      [new AlarmStatusWidget({ title: 'Alarms', alarms, width: 24, height: 3 })],
      [
        graph('Visitor requests', [visits, blocked]),
        graph('API requests', [loadBalancer.metrics.requestCount({ label: 'Requests' }), serverErrors(monitored)]),
        graph('API response time', [
          targets.metrics.targetResponseTime({ statistic: 'p50', label: 'Typical' }),
          targets.metrics.targetResponseTime({ statistic: 'p95', label: 'Slowest 5%' }),
        ]),
      ],
      [
        graph('API task (% used)', [
          service.metricCpuUtilization({ label: 'Processor' }),
          service.metricMemoryUtilization({ label: 'Memory' }),
        ]),
        graph(
          'Database load',
          [database.metricCPUUtilization({ label: 'Processor (%)' })],
          [database.metricDatabaseConnections({ label: 'Connections' })],
        ),
        graph(
          'Database space (bytes)',
          [database.metricFreeStorageSpace({ label: 'Free storage' })],
          [database.metricFreeableMemory({ label: 'Free memory' })],
        ),
      ],
    ],
  });
}
