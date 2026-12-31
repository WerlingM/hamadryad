export type EnvironmentName = 'dev' | 'prod';

export interface EnvironmentConfig {
  domain: string;
  monthlyBudgetUsd: number;
  /** Child zones hosted in other accounts, and the name servers they were given. */
  delegatedZones: { name: string; nameServers: string[] }[];
}

/**
 * The dev zone's name servers: the NameServers output of the dev foundation stack.
 * While this is empty, dev.hamadryad.garden doesn't resolve.
 */
const devNameServers: string[] = [];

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
