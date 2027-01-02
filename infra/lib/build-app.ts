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
import { AlertsStack } from './alerts-stack';
import { AuthStack } from './auth-stack';
import { BaselineStack } from './baseline-stack';
import { DatabaseStack } from './database-stack';
import { EdgeStack } from './edge-stack';
import { boundaryPolicyName } from './execution-policy';
import { FoundationStack } from './foundation-stack';
import { MonitoringStack } from './monitoring-stack';
import { NetworkStack } from './network-stack';
import { OrganizationStack } from './organization-stack';
import { ServiceStack } from './service-stack';
import { StorageStack } from './storage-stack';
import { TasksStack } from './tasks-stack';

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
 * Stacks the pipeline can deploy, through the CDK bootstrap roles. Every role they create
 * carries the permissions boundary.
 *
 * @param account - ID of the account the stack is deployed to.
 * @returns Stack properties shared by every stack the pipeline deploys.
 */
const automated = (account: string) => ({
  env: { account, region },
  permissionsBoundary: PermissionsBoundary.fromName(boundaryPolicyName),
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
      imageSourceAccount: name === 'prod' ? accounts.dev : undefined,
    });
    const foundation = new FoundationStack(app, `${name}-foundation`, {
      ...automated(account),
      stackName: 'hamadryad-foundation',
      config,
    });
    const storage = new StorageStack(app, `${name}-storage`, {
      ...automated(account),
      stackName: 'hamadryad-storage',
      // Prod runs the images that were tested in dev.
      imageReaderAccount: name === 'dev' ? accounts.prod : undefined,
      logRetentionDays: config.logRetentionDays,
    });
    const network = new NetworkStack(app, `${name}-network`, {
      ...automated(account),
      stackName: 'hamadryad-network',
      cidr: config.vpcCidr,
      logBucket: storage.logBucket,
    });
    const { database } = new DatabaseStack(app, `${name}-database`, {
      ...automated(account),
      stackName: 'hamadryad-database',
      config: config.database,
      vpc: network.vpc,
      clientSecurityGroup: network.apiSecurityGroup,
    });
    const alerts = new AlertsStack(app, `${name}-alerts`, {
      ...automated(account),
      stackName: 'hamadryad-alerts',
      alertEmail,
    });
    const auth = new AuthStack(app, `${name}-auth`, {
      ...automated(account),
      stackName: 'hamadryad-auth',
      config: config.auth,
      domain: config.domain,
      configurationSetName: alerts.configurationSet.configurationSetName,
    });
    const tasks = new TasksStack(app, `${name}-tasks`, {
      ...automated(account),
      stackName: 'hamadryad-tasks',
      vpc: network.vpc,
      repository: storage.apiRepository,
      database,
      logRetentionDays: config.logRetentionDays,
    });
    const service = new ServiceStack(app, `${name}-service`, {
      ...automated(account),
      stackName: 'hamadryad-service',
      domain: config.domain,
      vpc: network.vpc,
      apiSecurityGroup: network.apiSecurityGroup,
      cluster: tasks.cluster,
      repository: storage.apiRepository,
      database,
      appLoginSecret: tasks.appLoginSecret,
      photoBucket: storage.photoBucket,
      logBucket: storage.logBucket,
      certificate: foundation.certificate,
      signIn: { ...auth.signIn, url: `https://auth.${config.domain}` },
      logRetentionDays: config.logRetentionDays,
    });
    const { distribution } = new EdgeStack(app, `${name}-edge`, {
      ...automated(account),
      stackName: 'hamadryad-edge',
      domain: config.domain,
      zone: foundation.zone,
      certificate: foundation.certificate,
      webBucket: storage.webBucket,
      logBucket: storage.logBucket,
      loadBalancer: service.loadBalancer,
      userPoolId: auth.signIn.userPoolId,
      webConfig: config.webConfig,
      logRetentionDays: config.logRetentionDays,
    });
    new MonitoringStack(app, `${name}-monitoring`, {
      ...automated(account),
      stackName: 'hamadryad-monitoring',
      domain: config.domain,
      topic: alerts.topic,
      distribution,
      loadBalancer: service.loadBalancer,
      targets: service.targets,
      service: service.service,
      database,
    });
  }
  return app;
}
