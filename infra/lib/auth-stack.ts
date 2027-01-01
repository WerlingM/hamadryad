/**
 * @file Sign-in for one environment: the Cognito user pool, its hosted sign-in pages, and the
 * client the API uses to exchange sign-ins for tokens.
 */

import { CfnOutput, Duration, RemovalPolicy, SecretValue, Stack, StackProps } from 'aws-cdk-lib';
import {
  AccountRecovery,
  CfnManagedLoginBranding,
  CfnUserPoolClient,
  FeaturePlan,
  ManagedLoginVersion,
  Mfa,
  OAuthScope,
  UserPool,
  UserPoolEmail,
  VerificationEmailStyle,
} from 'aws-cdk-lib/aws-cognito';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';
import { AuthConfig } from '../config/environments';
import { signInAssets, signInStyle } from './sign-in-style';

export interface AuthStackProps extends StackProps {
  config: AuthConfig;
  /** Domain the environment's email is sent from. */
  domain: string;
  /** SES configuration set that reports bounces and complaints. */
  configurationSetName: string;
}

/** The user pool. Kept if the stack is deleted, because accounts can't be recreated. */
export class AuthStack extends Stack {
  /** What the API needs to sign people in. */
  readonly signIn: { userPoolId: string; clientId: string; clientSecret: Secret };

  /**
   * Creates the user pool, sign-in pages and API client.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, sign-in settings, and how email is sent.
   */
  constructor(scope: Construct, id: string, props: AuthStackProps) {
    super(scope, id, props);
    const { config, domain } = props;

    const pool = new UserPool(this, 'Users', {
      userPoolName: 'hamadryad',
      featurePlan: FeaturePlan.ESSENTIALS,
      selfSignUpEnabled: config.selfSignUp,
      signInAliases: { email: true },
      signInCaseSensitive: false,
      autoVerify: { email: true },
      standardAttributes: { email: { required: true, mutable: true } },
      // Keeps the old address until the new one is confirmed, since accounts are linked by email.
      keepOriginal: { email: true },
      passwordPolicy: {
        minLength: 12,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: false,
        tempPasswordValidity: Duration.days(7),
      },
      mfa: Mfa.OPTIONAL,
      mfaSecondFactor: { otp: true, sms: false },
      accountRecovery: AccountRecovery.EMAIL_ONLY,
      email: UserPoolEmail.withSES({
        fromEmail: `no-reply@${domain}`,
        fromName: 'Hamadryad',
        sesVerifiedDomain: domain,
        configurationSetName: props.configurationSetName,
      }),
      userInvitation: {
        emailSubject: 'Your Hamadryad invitation',
        emailBody: [
          "<p>You've been invited to Hamadryad, for planning and tracking your gardens.</p>",
          `<p>Sign in at <a href="${config.origins[0]}">${config.origins[0]}</a> with:</p>`,
          '<p>Email: {username}<br>Temporary password: {####}</p>',
          "<p>You'll choose your own password. The temporary one works for 7 days.</p>",
        ].join(''),
      },
      // Sent for password resets, and to confirm a new address.
      userVerification: {
        emailStyle: VerificationEmailStyle.CODE,
        emailSubject: 'Your Hamadryad code',
        emailBody: [
          '<p>Your Hamadryad code is <strong>{####}</strong>.</p>',
          "<p>If you didn't ask for it, ignore this email. Your account hasn't changed.</p>",
        ].join(''),
      },
      deletionProtection: true,
      removalPolicy: RemovalPolicy.RETAIN,
    });

    const client = pool.addClient('Api', {
      userPoolClientName: 'api',
      generateSecret: true,
      // Named because Cognito's defaults include the older refresh method, which rotation rules out.
      // Direct sign-in still needs the client secret; the app itself uses only the hosted pages.
      authFlows: { userSrp: true },
      oAuth: {
        flows: { authorizationCodeGrant: true },
        // COGNITO_ADMIN lets people change their own two-step sign-in. The API asks for it only when
        // someone confirms their password to do that, never for an ordinary session.
        scopes: [OAuthScope.OPENID, OAuthScope.EMAIL, OAuthScope.PROFILE, OAuthScope.COGNITO_ADMIN],
        callbackUrls: config.origins.map((origin) => `${origin}/auth/callback`),
        logoutUrls: config.origins.map((origin) => `${origin}/login`),
      },
      preventUserExistenceErrors: true,
      accessTokenValidity: Duration.minutes(15),
      idTokenValidity: Duration.minutes(15),
      refreshTokenValidity: Duration.days(30),
      // Each refresh replaces the token. The old one works briefly, for tabs that refresh together.
      refreshTokenRotationGracePeriod: Duration.seconds(60),
    });

    const signIn = pool.addDomain('SignIn', {
      cognitoDomain: { domainPrefix: config.domainPrefix },
      managedLoginVersion: ManagedLoginVersion.NEWER_MANAGED_LOGIN,
    });
    // The newer pages show an error until the client has a style.
    new CfnManagedLoginBranding(this, 'Branding', {
      userPoolId: pool.userPoolId,
      clientId: client.userPoolClientId,
      settings: signInStyle,
      assets: signInAssets,
    });

    const cfnClient = client.node.defaultChild as CfnUserPoolClient;
    const clientSecret = new Secret(this, 'ClientSecret', {
      description: 'Secret the API uses with the Cognito client',
      secretStringValue: SecretValue.resourceAttribute(cfnClient.attrClientSecret),
    });

    this.signIn = { userPoolId: pool.userPoolId, clientId: client.userPoolClientId, clientSecret };

    new CfnOutput(this, 'UserPoolId', { value: pool.userPoolId });
    new CfnOutput(this, 'ClientId', { value: client.userPoolClientId });
    new CfnOutput(this, 'ClientSecretArn', { value: clientSecret.secretArn });
    new CfnOutput(this, 'SignInUrl', { value: signIn.baseUrl() });
  }
}
