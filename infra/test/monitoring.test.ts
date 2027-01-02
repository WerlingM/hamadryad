/**
 * @file Checks the monitoring: the site is checked at its public address, every alarm emails, and a
 * missing site or API counts as a failure rather than as no news. Visitor numbers use the labels
 * CloudFront publishes them under.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { environments } from '../config/environments';
import { template } from './templates';

for (const environment of ['dev', 'prod'] as const) {
  const monitoring = () => template(`${environment}-monitoring`);
  const alarms = () =>
    Object.values(monitoring().findResources('AWS::CloudWatch::Alarm')).map((alarm) => alarm.Properties);

  test(`${environment} site is checked over HTTPS at its public address`, () => {
    monitoring().hasResourceProperties('AWS::Route53::HealthCheck', {
      HealthCheckConfig: {
        Type: 'HTTPS',
        FullyQualifiedDomainName: environments[environment].domain,
        ResourcePath: '/health',
      },
    });
  });

  test(`${environment} alarms all email when they start and when they're over`, () => {
    assert.equal(alarms().length, 7);
    for (const alarm of alarms()) {
      assert.equal(alarm.AlarmActions.length, 1, alarm.AlarmName);
      assert.deepEqual(alarm.OKActions, alarm.AlarmActions, alarm.AlarmName);
      assert.ok(alarm.AlarmDescription, alarm.AlarmName);
    }
  });

  test(`${environment} silence from the site or the API raises an alarm`, () => {
    const silent = alarms().filter((alarm) => alarm.TreatMissingData === 'breaching');
    assert.deepEqual(silent.map((alarm) => alarm.AlarmName).sort(), ['hamadryad-NoHealthyApi', 'hamadryad-SiteDown']);
  });

  test(`${environment} API alarm counts missing readings as no healthy copies`, () => {
    const metrics = alarms().find((alarm) => alarm.AlarmName === 'hamadryad-NoHealthyApi')?.Metrics;
    assert.ok(metrics.some((metric: { Expression?: string }) => metric.Expression === 'FILL(healthy, 0)'));
    assert.equal(metrics.find((metric: { Id: string }) => metric.Id === 'healthy').MetricStat.Period, 60);
  });

  test(`${environment} dashboard reads visitor numbers from CloudFront's global region`, () => {
    const [dashboard] = Object.values(monitoring().findResources('AWS::CloudWatch::Dashboard'));
    const body = dashboard.Properties.DashboardBody['Fn::Join'][1].map((part: unknown) =>
      typeof part === 'string' ? part : 'token',
    );
    assert.match(body.join(''), /"AWS\/CloudFront","Requests","DistributionId","token","Region","Global"/);
  });
}
