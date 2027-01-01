/**
 * @file Public, per-environment configuration: domains, budgets, network ranges and database sizes.
 * Values that must stay out of the public repository are in settings.ts.
 */

export type EnvironmentName = 'dev' | 'prod';

export interface DatabaseConfig {
  instanceType: string;
  /** Keeps a standby copy in a second zone. Roughly doubles the database's cost. */
  multiAz: boolean;
  backupRetentionDays: number;
  deletionProtection: boolean;
}

export interface EnvironmentConfig {
  domain: string;
  monthlyBudgetUsd: number;
  /** Child zones hosted in other accounts, and the name servers they were given. */
  delegatedZones: { name: string; nameServers: string[] }[];
  /** Different in each environment, so the networks could be connected later. */
  vpcCidr: string;
  logRetentionDays: number;
  database: DatabaseConfig;
}

/** The dev zone's name servers: the NameServers output of the dev foundation stack. */
const devNameServers = [
  'ns-1525.awsdns-62.org',
  'ns-590.awsdns-09.net',
  'ns-2012.awsdns-59.co.uk',
  'ns-450.awsdns-56.com',
];

export const environments: Record<EnvironmentName, EnvironmentConfig> = {
  dev: {
    domain: 'dev.hamadryad.garden',
    monthlyBudgetUsd: 110,
    delegatedZones: [],
    vpcCidr: '10.0.0.0/16',
    logRetentionDays: 30,
    database: {
      instanceType: 't4g.micro',
      multiAz: false,
      backupRetentionDays: 7,
      deletionProtection: false,
    },
  },
  prod: {
    domain: 'hamadryad.garden',
    monthlyBudgetUsd: 130,
    delegatedZones: [{ name: 'dev', nameServers: devNameServers }],
    vpcCidr: '10.1.0.0/16',
    logRetentionDays: 90,
    database: {
      instanceType: 't4g.small',
      multiAz: false,
      backupRetentionDays: 30,
      deletionProtection: true,
    },
  },
};

export const managementMonthlyBudgetUsd = 10;
