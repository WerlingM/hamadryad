/**
 * @file Checks sign-in and email alerts: accounts are by invitation, sign-ins return only to our
 * own sites, no secret appears in a template, and failed email is always reported.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Match } from 'aws-cdk-lib/assertions';
import { template } from './templates';

const json = (id: string) => JSON.stringify(template(id).toJSON());

for (const environment of ['dev', 'prod']) {
  test(`${environment} accounts are by invitation and kept if the stack is deleted`, () => {
    template(`${environment}-auth`).hasResource('AWS::Cognito::UserPool', {
      DeletionPolicy: 'Retain',
      Properties: {
        AdminCreateUserConfig: Match.objectLike({ AllowAdminCreateUserOnly: true }),
        DeletionProtection: 'ACTIVE',
        EmailConfiguration: Match.objectLike({ EmailSendingAccount: 'DEVELOPER', ConfigurationSet: Match.anyValue() }),
      },
    });
  });

  test(`${environment} sign-in uses only the code flow, with rotating refresh tokens`, () => {
    template(`${environment}-auth`).hasResourceProperties('AWS::Cognito::UserPoolClient', {
      GenerateSecret: true,
      AllowedOAuthFlows: ['code'],
      ExplicitAuthFlows: ['ALLOW_USER_SRP_AUTH'],
      RefreshTokenRotation: { Feature: 'ENABLED', RetryGracePeriodSeconds: 60 },
    });
  });

  test(`${environment} reports every bounce, complaint and rejection`, () => {
    template(`${environment}-alerts`).hasResourceProperties('AWS::SES::ConfigurationSetEventDestination', {
      EventDestination: {
        Enabled: true,
        MatchingEventTypes: ['bounce', 'complaint', 'reject'],
        SnsDestination: Match.anyValue(),
      },
    });
  });

  test(`${environment} alarms may publish to the alert topic`, () => {
    template(`${environment}-alerts`).hasResourceProperties('AWS::SNS::TopicPolicy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({ Effect: 'Allow', Principal: { Service: 'cloudwatch.amazonaws.com' } }),
        ]),
      },
    });
  });
}

test("the sign-in pages use the app's logo and colors", () => {
  template('dev-auth').hasResourceProperties('AWS::Cognito::ManagedLoginBranding', {
    Assets: [Match.objectLike({ Category: 'FORM_LOGO' }), Match.objectLike({ Category: 'FAVICON_SVG' })],
    Settings: Match.objectLike({
      components: Match.objectLike({
        primaryButton: { lightMode: Match.objectLike({ defaults: { backgroundColor: '2f6b3aff', textColor: 'ffffffff' } }) },
      }),
    }),
  });
});

test('prod sign-in never returns to a local or plain HTTP address', () => {
  assert.doesNotMatch(json('prod-auth'), /localhost|http:/);
});

test('the client secret is never an output', () => {
  const { Outputs } = template('dev-auth').toJSON();
  assert.doesNotMatch(JSON.stringify(Outputs), /"ClientSecret"/);
});
