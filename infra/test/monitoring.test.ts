/**
 * @file Checks the monitoring: the site is checked at its public address, every alarm emails, and a
 * missing site or API counts as a failure rather than as no news.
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
}
