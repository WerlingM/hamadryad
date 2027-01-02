/**
 * @file What GitHub's deploy role can do besides starting CDK: push the API image, run the one-off
 * database task, upload the web app and clear CloudFront's cache. Each permission is limited to the
 * one resource the deploy scripts use.
 */

import { PolicyStatement } from 'aws-cdk-lib/aws-iam';

/** Actions that read an image from a registry. */
export const pullActions = ['ecr:BatchCheckLayerAvailability', 'ecr:BatchGetImage', 'ecr:GetDownloadUrlForLayer'];

/**
 * Lists the permissions the deploy scripts need.
 *
 * @param account - ID of the account being deployed to.
 * @param region - Region everything is in.
 * @param sourceAccount - Account whose tested images are copied, if images aren't built for this one.
 * @returns Statements for the deploy role.
 */
export function deployRoleStatements(account: string, region: string, sourceAccount?: string): PolicyStatement[] {
  const arn = (service: string, resource: string) => `arn:aws:${service}:${region}:${account}:${resource}`;
  const repository = (owner: string) => `arn:aws:ecr:${region}:${owner}:repository/hamadryad-api`;
  const statements = [
    new PolicyStatement({
      sid: 'ReadStackOutputs',
      actions: ['cloudformation:DescribeStacks'],
      resources: [arn('cloudformation', 'stack/hamadryad-*/*')],
    }),
    new PolicyStatement({
      sid: 'SignInToRegistry',
      actions: ['ecr:GetAuthorizationToken'],
      resources: ['*'],
    }),
    new PolicyStatement({
      sid: 'PushImage',
      actions: [
        ...pullActions,
        'ecr:CompleteLayerUpload',
        'ecr:DescribeImages',
        'ecr:DescribeImageScanFindings',
        'ecr:InitiateLayerUpload',
        'ecr:PutImage',
        'ecr:UploadLayerPart',
      ],
      resources: [repository(account)],
    }),
    new PolicyStatement({
      sid: 'RunDatabaseTask',
      actions: ['ecs:RunTask'],
      resources: [arn('ecs', 'task-definition/hamadryad-database:*')],
      conditions: { ArnEquals: { 'ecs:cluster': arn('ecs', 'cluster/hamadryad') } },
    }),
    new PolicyStatement({
      sid: 'FollowDatabaseTask',
      actions: ['ecs:DescribeTasks'],
      resources: [arn('ecs', 'task/hamadryad/*')],
    }),
    new PolicyStatement({
      sid: 'ReadTaskDefinitions',
      // AWS doesn't support limiting this one to a resource.
      actions: ['ecs:DescribeTaskDefinition'],
      resources: ['*'],
    }),
    new PolicyStatement({
      sid: 'PassDatabaseTaskRoles',
      actions: ['iam:PassRole'],
      resources: [`arn:aws:iam::${account}:role/hamadryad-tasks-*`],
      conditions: { StringEquals: { 'iam:PassedToService': 'ecs-tasks.amazonaws.com' } },
    }),
    new PolicyStatement({
      sid: 'ReadDatabaseTaskLog',
      actions: ['logs:FilterLogEvents'],
      resources: [arn('logs', 'log-group:/hamadryad/tasks:*')],
    }),
    new PolicyStatement({
      sid: 'UploadWebApp',
      actions: ['s3:PutObject'],
      resources: ['arn:aws:s3:::hamadryad-storage-web*/*'],
    }),
    new PolicyStatement({
      sid: 'ClearCache',
      actions: ['cloudfront:CreateInvalidation'],
      resources: [`arn:aws:cloudfront::${account}:distribution/*`],
    }),
  ];
  if (sourceAccount) {
    statements.push(
      new PolicyStatement({ sid: 'CopyTestedImage', actions: pullActions, resources: [repository(sourceAccount)] }),
    );
  }
  return statements;
}
