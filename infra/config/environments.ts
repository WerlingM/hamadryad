/**
 * @file Public, per-environment configuration: domains, DNS delegation and monthly budgets.
 * Values that must stay out of the public repository are in settings.ts.
 */

export type EnvironmentName = 'dev' | 'prod';

export interface EnvironmentConfig {
  domain: string;
  monthlyBudgetUsd: number;
  /** Child zones hosted in other accounts, and the name servers they were given. */
  delegatedZones: { name: string; nameServers: string[] }[];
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
  },
  prod: {
    domain: 'hamadryad.garden',
    monthlyBudgetUsd: 130,
    delegatedZones: [{ name: 'dev', nameServers: devNameServers }],
  },
};

export const managementMonthlyBudgetUsd = 10;
