/**
 * @file Security and cost baseline that every account gets: GuardDuty, IAM Access Analyzer and a
 * monthly budget with email alerts.
 */

import { Stack, StackProps } from 'aws-cdk-lib';
import { CfnAnalyzer } from 'aws-cdk-lib/aws-accessanalyzer';
import { CfnBudget } from 'aws-cdk-lib/aws-budgets';
import { CfnDetector } from 'aws-cdk-lib/aws-guardduty';
import { Construct } from 'constructs';

export interface BaselineStackProps extends StackProps {
  monthlyBudgetUsd: number;
  alertEmail: string;
  /** Counts only this account's costs. The management account's budget covers every account otherwise. */
  ownCostsOnly?: boolean;
}

/** Threat detection, access analysis and a budget. Deployed to every account. */
export class BaselineStack extends Stack {
  /**
   * Creates the threat detector, access analyzer and monthly budget.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, the budget in US dollars and what it covers, and the alert address.
   */
  constructor(scope: Construct, id: string, props: BaselineStackProps) {
    super(scope, id, props);

    // Features for services this project doesn't use are off, to avoid paying for them.
    new CfnDetector(this, 'GuardDuty', {
      enable: true,
      features: [
        { name: 'S3_DATA_EVENTS', status: 'ENABLED' },
        { name: 'RDS_LOGIN_EVENTS', status: 'ENABLED' },
        { name: 'EKS_AUDIT_LOGS', status: 'DISABLED' },
        { name: 'EBS_MALWARE_PROTECTION', status: 'DISABLED' },
        { name: 'LAMBDA_NETWORK_LOGS', status: 'DISABLED' },
      ],
    });

    new CfnAnalyzer(this, 'AccessAnalyzer', { type: 'ACCOUNT' });

    // Forecasts need several weeks of history, so actual spend is watched as well.
    const alerts = [
      { notificationType: 'FORECASTED', threshold: 80 },
      { notificationType: 'FORECASTED', threshold: 100 },
      { notificationType: 'ACTUAL', threshold: 100 },
    ];
    new CfnBudget(this, 'MonthlyBudget', {
      budget: {
        budgetType: 'COST',
        timeUnit: 'MONTHLY',
        budgetLimit: { amount: props.monthlyBudgetUsd, unit: 'USD' },
        costFilters: props.ownCostsOnly ? { LinkedAccount: [this.account] } : undefined,
      },
      notificationsWithSubscribers: alerts.map((alert) => ({
        notification: { ...alert, comparisonOperator: 'GREATER_THAN', thresholdType: 'PERCENTAGE' },
        subscribers: [{ subscriptionType: 'EMAIL', address: props.alertEmail }],
      })),
    });
  }
}
