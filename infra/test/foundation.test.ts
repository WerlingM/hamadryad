/**
 * @file Checks the security rules of the synthesized templates: who can deploy, what a deployment
 * can change, and which accounts the organization policies cover.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Match } from 'aws-cdk-lib/assertions';
import { accounts } from '../config/settings';
import { pullActions } from '../lib/deploy-role-policy';
import { guardrailPolicy } from '../lib/organization-policies';
import { app, template } from './templates';

for (const environment of ['dev', 'prod']) {
  test(`${environment} deploy role trusts only its own GitHub environment`, () => {
    const [role] = Object.values(template(`${environment}-access`).findResources('AWS::IAM::Role'));
    const statements = role.Properties.AssumeRolePolicyDocument.Statement;
    assert.equal(statements.length, 1);
    assert.deepEqual(statements[0].Condition, {
      StringEquals: {
        'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
        'token.actions.githubusercontent.com:sub': `repo:WerlingM@5623485/hamadryad@1290534739:environment:${environment}`,
      },
    });
  });

  test(`${environment} deployments can only change roles that carry the boundary`, () => {
    template(`${environment}-access`).hasResourceProperties('AWS::IAM::ManagedPolicy', {
      ManagedPolicyName: 'hamadryad-cfn-execution',
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Sid: 'ChangeRolesWithBoundary',
            Condition: { StringEquals: { 'iam:PermissionsBoundary': Match.anyValue() } },
          }),
          Match.objectLike({ Sid: 'ProtectDeployRole', Effect: 'Deny' }),
        ]),
      },
    });
  });
}

test('deploy roles have no broad permissions', () => {
  // AWS doesn't support limiting these to a resource.
  const unlimited = ['ecr:GetAuthorizationToken', 'ecs:DescribeTaskDefinition'];
  for (const environment of ['dev', 'prod']) {
    const policies = Object.values(template(`${environment}-access`).findResources('AWS::IAM::Policy'));
    assert.equal(policies.length, 1);
    for (const { Action, Resource } of policies[0].Properties.PolicyDocument.Statement) {
      const actions = [Action].flat();
      assert.ok(actions.every((action: string) => !action.includes('*')), `${actions}`);
      if (Resource === '*') assert.ok(actions.every((action: string) => unlimited.includes(action)), `${actions}`);
    }
  }
});

test("prod can copy dev's images but not change them, and dev can't read prod's", () => {
  const registry = (account: string) => `:${account}:repository/hamadryad-api`;
  const copy = (environment: string) =>
    Object.values(template(`${environment}-access`).findResources('AWS::IAM::Policy'))
      .flatMap((policy) => policy.Properties.PolicyDocument.Statement)
      .filter((statement) => JSON.stringify(statement.Resource).includes(registry(environment === 'prod' ? accounts.dev : accounts.prod)));
  assert.equal(copy('dev').length, 0);
  assert.deepEqual(copy('prod').map((statement) => statement.Action), [pullActions]);
  template('dev-storage').hasResourceProperties('AWS::ECR::Repository', {
    RepositoryPolicyText: { Statement: [Match.objectLike({ Action: pullActions })] },
  });
  template('prod-storage').hasResourceProperties('AWS::ECR::Repository', { RepositoryPolicyText: Match.absent() });
});

test('stacks a person deploys use no bootstrap roles', () => {
  const manual = app.synth().stacks.filter((stack) => /-(baseline|organization|access)$/.test(stack.id));
  assert.equal(manual.length, 6);
  for (const stack of manual) {
    assert.equal(stack.assumeRoleArn, undefined);
    assert.equal(stack.cloudFormationExecutionRoleArn, undefined);
  }
});

test('the S3 public-access block leaves the management account alone', () => {
  template('management-organization').hasResourceProperties('AWS::Organizations::Policy', {
    Type: 'S3_POLICY',
    TargetIds: [accounts.dev, accounts.prod],
  });
});

test('guardrail policy fits the 5,120-character limit', () => {
  assert.ok(JSON.stringify(guardrailPolicy).length <= 5120);
});

test("the management budget leaves out the other accounts' costs", () => {
  template('management-baseline').hasResourceProperties('AWS::Budgets::Budget', {
    Budget: { CostFilters: { LinkedAccount: [accounts.management] } },
  });
});
