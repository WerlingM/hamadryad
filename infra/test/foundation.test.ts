/**
 * @file Checks the security rules of the synthesized templates: who can deploy, what a deployment
 * can change, and which accounts the organization policies cover.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Stack } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { buildApp } from '../lib/build-app';
import { accounts } from '../config/settings';
import { guardrailPolicy } from '../lib/organization-policies';

const app = buildApp();

/**
 * Loads a stack's synthesized template.
 *
 * @param id - Name of the stack within the app.
 * @returns The template, ready for assertions.
 */
const template = (id: string) => Template.fromStack(app.node.findChild(id) as Stack);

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

test('stacks a person deploys use no bootstrap roles', () => {
  const manual = app.synth().stacks.filter((stack) => !stack.id.endsWith('-foundation'));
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
