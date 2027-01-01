/**
 * @file IAM permissions for deployments: what CloudFormation can do, and the boundary on any role
 * it creates. Together they stop a compromised pipeline from raising its own privileges.
 */

import { Effect, PolicyStatement } from 'aws-cdk-lib/aws-iam';

export const executionPolicyName = 'hamadryad-cfn-execution';
export const boundaryPolicyName = 'hamadryad-boundary';
export const deployRoleName = 'hamadryad-github-deploy';

/** Services the deployment plan uses. Add to this list when a sprint needs another one. */
const services = [
  'acm',
  'application-autoscaling',
  'cloudfront',
  'cloudwatch',
  'cognito-idp',
  'ec2',
  'ecr',
  'ecs',
  'elasticloadbalancing',
  'events',
  'kms',
  'lambda',
  'logs',
  'rds',
  'route53',
  's3',
  'secretsmanager',
  'ses',
  'sns',
  'wafv2',
];

/**
 * Allows every action on the services the project uses.
 *
 * @returns The policy statement, new on each call.
 */
const useServices = () =>
  new PolicyStatement({
    sid: 'UseProjectServices',
    actions: services.map((service) => `${service}:*`),
    resources: ['*'],
  });

/**
 * The most any role created by a deployment can do. It includes no IAM access.
 *
 * @returns Statements for the permissions boundary policy.
 */
export const boundaryStatements = () => [
  useServices(),
  new PolicyStatement({
    sid: 'AllowEcsExec',
    actions: ['ssmmessages:*'],
    resources: ['*'],
  }),
];

/**
 * What CloudFormation can do when it deploys a stack. It can only create roles that carry
 * the boundary, so a deployment can't grant itself or anything else more than the boundary.
 *
 * @param account - ID of the account the policy belongs to.
 * @returns Statements for the CloudFormation execution policy.
 */
export function executionStatements(account: string): PolicyStatement[] {
  const projectRoles = `arn:aws:iam::${account}:role/hamadryad-*`;
  const boundaryArn = `arn:aws:iam::${account}:policy/${boundaryPolicyName}`;
  return [
    useServices(),
    new PolicyStatement({
      sid: 'ReadParameters',
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: ['*'],
    }),
    new PolicyStatement({
      sid: 'ChangeRolesWithBoundary',
      actions: [
        'iam:AttachRolePolicy',
        'iam:CreateRole',
        'iam:DeleteRolePolicy',
        'iam:DetachRolePolicy',
        'iam:PutRolePermissionsBoundary',
        'iam:PutRolePolicy',
      ],
      resources: [projectRoles],
      conditions: { StringEquals: { 'iam:PermissionsBoundary': boundaryArn } },
    }),
    new PolicyStatement({
      sid: 'ManageProjectRoles',
      actions: [
        'iam:DeleteRole',
        'iam:GetRole',
        'iam:GetRolePolicy',
        'iam:ListAttachedRolePolicies',
        'iam:ListRolePolicies',
        'iam:PassRole',
        'iam:TagRole',
        'iam:UntagRole',
        'iam:UpdateAssumeRolePolicy',
        'iam:UpdateRole',
      ],
      resources: [projectRoles],
    }),
    new PolicyStatement({
      sid: 'CreateServiceLinkedRoles',
      actions: ['iam:CreateServiceLinkedRole'],
      resources: [`arn:aws:iam::${account}:role/aws-service-role/*`],
    }),
    new PolicyStatement({
      sid: 'ProtectDeployRole',
      effect: Effect.DENY,
      actions: ['iam:*'],
      resources: [`arn:aws:iam::${account}:role/${deployRoleName}`],
    }),
  ];
}
