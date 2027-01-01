# Managing users

[Developer guide](index.md)

Accounts live in Amazon Cognito, with a separate user pool for each environment. People join by invitation. Their user in the app's own database is created the first time they sign in.

You need AWS access to the environment: sign in with `aws sso login --profile hamadryad-dev` (or `hamadryad-prod`). The scripts use dev unless given another profile.

## Inviting someone

```sh
scripts/invite-user.sh person@example.com
```

Cognito emails them a temporary password that works for 7 days. Run the same command again to send a new one.

**If they already have a user in the app's database, invite the same email address.** That's how the two are linked at first sign-in. A different address gives them a new, empty account.

## Helping someone who can't sign in

| Problem | What to do |
|---|---|
| Forgot their password | They choose **Forgot your password?** on the sign-in page. |
| The invitation expired | Run the invite script again. |
| Lost the phone with their authenticator app | Check that it's really them, then turn two-step sign-in off as shown below. Cognito has no recovery codes. |
| "That email address can't be matched to an account" | The address is unverified, or is linked to a different Cognito account. The API log says which. |

In these commands, `<pool>` is the `UserPoolId` output of the `hamadryad-auth` stack.

```sh
# Turn off two-step sign-in
aws cognito-idp admin-set-user-mfa-preference --profile hamadryad-dev --region us-east-1 \
  --user-pool-id <pool> --username person@example.com \
  --software-token-mfa-settings Enabled=false,PreferredMfa=false
```

## Removing access

```sh
# Block new sign-ins (admin-enable-user undoes it), then end existing sessions
aws cognito-idp admin-disable-user --profile hamadryad-dev --region us-east-1 \
  --user-pool-id <pool> --username person@example.com
aws cognito-idp admin-user-global-sign-out --profile hamadryad-dev --region us-east-1 \
  --user-pool-id <pool> --username person@example.com
```

A page that's already open can keep working for up to 15 minutes, until its access token expires. Their homes and plants stay in the database.

Prefer disabling to deleting. Someone deleted from Cognito and invited again gets a new Cognito ID, and can't be matched to their old user until its `cognitoId` is cleared in the database.

## Letting anyone sign up

Set `selfSignUp` to `true` for the environment in `infra/config/environments.ts` and deploy its `auth` stack. The sign-in page then offers **Create an account**, and new people confirm their email address with a code. Before doing this in prod, plan for abuse: each account can upload photos, and can add to the shared plant catalog.

## Adding Google, Microsoft or another sign-in provider

This isn't built yet. It would take:

- Registering Hamadryad with the provider, and keeping the client secret it issues in Secrets Manager.
- Adding the provider to the user pool in `infra/lib/auth-stack.ts` and listing it on the API's client. The sign-in page then shows a button for it, with no change to the web app.
- Mapping the provider's email address and whether it's verified. The API links people only by verified address, so a provider that doesn't say gets refused.
- Deciding how to link people who already have a password. Cognito treats the provider's sign-in as a separate account, and the API refuses an address that's already linked. This is the hard part.
- Checking the price. Cognito charges for people who sign in through SAML and OpenID Connect providers after the first 50 a month.
