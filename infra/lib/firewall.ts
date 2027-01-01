/**
 * @file The web firewall in front of CloudFront: AWS's managed rules for common attacks, and a
 * limit on how many requests one address can make.
 */

import { ArnFormat, RemovalPolicy, Stack } from 'aws-cdk-lib';
import { LogGroup } from 'aws-cdk-lib/aws-logs';
import { CfnLoggingConfiguration, CfnWebACL } from 'aws-cdk-lib/aws-wafv2';
import { Construct } from 'constructs';

/** Requests allowed from one address in five minutes. A busy page makes a few dozen. */
const requestLimit = 2000;

/**
 * Rules that inspect request bodies, which would block normal use: photos and lot outlines are
 * larger than they allow, and image data can contain any sequence of bytes. They only count
 * matches. The API checks uploads itself.
 */
const bodyRules = ['SizeRestrictions_BODY', 'CrossSiteScripting_BODY', 'GenericLFI_BODY', 'GenericRFI_BODY'];

const metric = (metricName: string) => ({
  cloudWatchMetricsEnabled: true,
  metricName,
  sampledRequestsEnabled: true,
});

/**
 * Describes one of AWS's managed rule groups.
 *
 * @param priority - Order it runs in.
 * @param name - The group's name, without the prefix they all share.
 * @param countOnly - Rules in the group that shouldn't block.
 * @returns The rule.
 */
const managed = (priority: number, name: string, countOnly: string[] = []): CfnWebACL.RuleProperty => ({
  name,
  priority,
  overrideAction: { none: {} },
  statement: {
    managedRuleGroupStatement: {
      vendorName: 'AWS',
      name: `AWSManagedRules${name}`,
      ruleActionOverrides: countOnly.map((rule) => ({ name: rule, actionToUse: { count: {} } })),
    },
  },
  visibilityConfig: metric(name),
});

/**
 * Creates the firewall. It logs only what it blocks, without sign-in tokens or cookies.
 *
 * @param scope - Construct that contains it.
 * @param logRetentionDays - How long to keep its log.
 * @returns The firewall, to attach to a distribution.
 */
export function createFirewall(scope: Construct, logRetentionDays: number): CfnWebACL {
  const firewall = new CfnWebACL(scope, 'Firewall', {
    name: 'hamadryad',
    scope: 'CLOUDFRONT',
    defaultAction: { allow: {} },
    visibilityConfig: metric('hamadryad'),
    rules: [
      {
        name: 'RequestLimit',
        priority: 0,
        action: { block: { customResponse: { responseCode: 429 } } },
        statement: { rateBasedStatement: { limit: requestLimit, aggregateKeyType: 'IP' } },
        visibilityConfig: metric('RequestLimit'),
      },
      managed(1, 'AmazonIpReputationList'),
      managed(2, 'KnownBadInputsRuleSet'),
      managed(3, 'CommonRuleSet', bodyRules),
    ],
  });

  // WAF accepts only log groups whose names start this way.
  const logs = new LogGroup(scope, 'FirewallLogs', {
    logGroupName: 'aws-waf-logs-hamadryad',
    retention: logRetentionDays,
    removalPolicy: RemovalPolicy.DESTROY,
  });
  new CfnLoggingConfiguration(scope, 'FirewallLogging', {
    resourceArn: firewall.attrArn,
    // Without the ":*" that the log group's own ARN ends with, which WAF doesn't accept.
    logDestinationConfigs: [
      Stack.of(scope).formatArn({
        service: 'logs',
        resource: 'log-group',
        resourceName: logs.logGroupName,
        arnFormat: ArnFormat.COLON_RESOURCE_NAME,
      }),
    ],
    redactedFields: [
      { singleHeader: { Name: 'authorization' } },
      { singleHeader: { Name: 'cookie' } },
      { queryString: {} },
    ],
    loggingFilter: {
      DefaultBehavior: 'DROP',
      Filters: [
        { Behavior: 'KEEP', Requirement: 'MEETS_ANY', Conditions: [{ ActionCondition: { Action: 'BLOCK' } }] },
      ],
    },
  });
  return firewall;
}
