/**
 * @file Assembles the CDK app: which stacks exist, which account each one goes to, and whether a
 * person or the pipeline deploys it. Shared by the CLI entry point and the tests.
 */

import { App, LegacyStackSynthesizer, PermissionsBoundary } from 'aws-cdk-lib';
import {
  EnvironmentName,
  environments,
  managementMonthlyBudgetUsd,
} from '../config/environments';
import { accounts, alertEmail, organization, region } from '../config/settings';
import { AccessStack } from './access-stack';
import { BaselineStack } from './baseline-stack';
import { boundaryPolicyName } from './execution-policy';
import { FoundationStack } from './foundation-stack';
import { OrganizationStack } from './organization-stack';

/**
 * Stacks a person deploys with their own SSO credentials. They don't use the CDK bootstrap
 * roles, so they work before bootstrapping and stay out of the pipeline's reach.
 * The legacy synthesizer is the one that names no roles at all; it can't deploy assets.
 *
 * @param account - ID of the account the stack is deployed to.
 * @returns Stack properties shared by every manually deployed stack.
 */
const manual = (account: string) => ({
  env: { account, region },
  synthesizer: new LegacyStackSynthesizer(),
  terminationProtection: true,
});

/**
 * Adds every stack, for the management account and each environment, to a CDK app.
 *
 * @param app - App to add the stacks to; a new one by default.
 * @returns The same app, ready to synthesize.
 */
export function buildApp(app = new App()): App {
  new BaselineStack(app, 'management-baseline', {
    ...manual(accounts.management),
    stackName: 'hamadryad-baseline',
    monthlyBudgetUsd: managementMonthlyBudgetUsd,
    ownCostsOnly: true,
    alertEmail,
  });
  new OrganizationStack(app, 'management-organization', {
    ...manual(accounts.management),
    stackName: 'hamadryad-organization',
    organizationId: organization.id,
    organizationRootId: organization.rootId,
    // Not the management account: it's a personal account with unrelated buckets.
    privateS3Accounts: [accounts.dev, accounts.prod],
  });

  for (const name of Object.keys(environments) as EnvironmentName[]) {
    const config = environments[name];
    const account = accounts[name];

    new BaselineStack(app, `${name}-baseline`, {
      ...manual(account),
      stackName: 'hamadryad-baseline',
      monthlyBudgetUsd: config.monthlyBudgetUsd,
      alertEmail,
    });
    new AccessStack(app, `${name}-access`, {
      ...manual(account),
      stackName: 'hamadryad-access',
      environment: name,
    });
    new FoundationStack(app, `${name}-foundation`, {
      env: { account, region },
      stackName: 'hamadryad-foundation',
      permissionsBoundary: PermissionsBoundary.fromName(boundaryPolicyName),
      terminationProtection: true,
      config,
    });
  }
  return app;
}
