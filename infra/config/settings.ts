/**
 * @file Settings shared by every stack. Account IDs, organization IDs and the alert address are
 * read from infra/.env and validated, because the repository is public. The region and GitHub
 * repository identity are fixed here.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';

const envFile = join(__dirname, '..', '.env');
const hasEnvFile = existsSync(envFile);
if (hasEnvFile) process.loadEnvFile(envFile);

/**
 * Reads a private setting. Placeholders let `cdk synth` run without infra/.env (in CI,
 * for example). Once infra/.env exists every value is required, so none can be deployed.
 *
 * @param name - Environment variable to read.
 * @param placeholder - Value to use when there is no infra/.env.
 * @param pattern - Format the value must match.
 * @returns The validated value.
 * @throws If the value is missing or doesn't match the pattern.
 */
function setting(name: string, placeholder: string, pattern: RegExp): string {
  const value = process.env[name] || (hasEnvFile ? '' : placeholder);
  if (!pattern.test(value)) throw new Error(`${name} in infra/.env is not valid: "${value}"`);
  return value;
}

const accountId = /^\d{12}$/;

export const accounts = {
  management: setting('MANAGEMENT_ACCOUNT_ID', '000000000001', accountId),
  dev: setting('DEV_ACCOUNT_ID', '000000000002', accountId),
  prod: setting('PROD_ACCOUNT_ID', '000000000003', accountId),
};

export const organization = {
  id: setting('ORGANIZATION_ID', 'o-placeholder', /^o-[a-z0-9]{10,32}$/),
  rootId: setting('ORGANIZATION_ROOT_ID', 'r-0000', /^r-[0-9a-z]{4,32}$/),
};

export const alertEmail = setting('ALERT_EMAIL', 'alerts@example.com', /^[^@\s]+@[^@\s]+$/);

/** Also where CloudFront's certificates and firewall have to be, so one region covers everything. */
export const region = 'us-east-1';

/** Numeric IDs come from https://api.github.com/repos/WerlingM/hamadryad and never change. */
export const github = {
  owner: 'WerlingM',
  ownerId: 5623485,
  repo: 'hamadryad',
  repoId: 1290534739,
};
