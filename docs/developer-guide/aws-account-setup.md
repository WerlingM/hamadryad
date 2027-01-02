# AWS Account and Domain Setup

[Docs home](../index.md) · [Developer Guide](index.md) · [AWS deployment plan](aws-deployment-plan.md)

One-time setup for running Hamadryad on AWS: accounts, sign-in, security baseline, domain, email and GitHub access. It covers Sprint 14 of the [deployment plan](aws-deployment-plan.md) and assumes no AWS experience. **Follow the steps in order**, because later ones depend on earlier ones.

Commands run from the `infra/` folder unless noted. Console menus change from time to time, so names may differ slightly.

## How it fits together

| Account | What's in it |
|---|---|
| **Management** (your existing account) | Billing, the organization, the audit log, and the domain registration |
| **Dev** | Everything for `dev.hamadryad.garden` |
| **Prod** | Everything for `hamadryad.garden` |

The CDK code in `infra/` has two kinds of stack:

- **Deployed only by a person, through single sign-on:** `baseline` (GuardDuty, Access Analyzer, budget), `organization` (audit log, organization policies) and `access` (what GitHub may do). The pipeline can't change these, so it can't give itself more access.
- **Deployed by a person now and by the pipeline from Sprint 20:** `foundation` (DNS and email) and everything added in later sprints.

## 1. Secure the management account

1. Sign in to your existing account as the root user (the email address it was created with).
2. Under **Security credentials**, add MFA. A passkey or hardware key is best; add a second one as a backup.
3. On the same page, delete any root access keys.
4. Under **Account → IAM user and role access to Billing information**, activate access. Only root can do this, and without it the billing pages in step 11 are blocked even for administrators.
5. If you don't have one yet, create an IAM user with administrator access and MFA, and sign out of root. It's needed only until single sign-on works.

## 2. Create the organization and accounts

**If your account is on the AWS free plan, creating an organization moves it to a paid plan and its free credits expire immediately.**

1. Open **AWS Organizations** and choose **Create an organization**. Keep all features enabled.
2. Under **AWS accounts**, choose **Add an AWS account** twice, naming them `hamadryad-dev` and `hamadryad-prod`. Each needs its own email address. Many providers, Gmail included, deliver `you+aws-dev@…` to your normal inbox.
3. Note the three 12-digit account IDs, the organization ID (`o-…`) and the root ID (`r-…`).

New member accounts have no root password, so there is nothing to sign in to. Leave it that way. If you ever set one, add MFA straight away.

## 3. Set up single sign-on

1. Switch the console to **US East (N. Virginia)**, open **IAM Identity Center** and enable it for the organization.
2. Under **Settings → Authentication**, require MFA at every sign-in, and require users without a device to register one.
3. Add a user for yourself and accept the email invitation.
4. Create a permission set from the predefined **AdministratorAccess** policy.
5. Under **AWS accounts**, select all three accounts and assign your user with that permission set.
6. Note the **AWS access portal URL**. This is how you sign in from now on.
7. Once the portal and step 4 both work, delete the IAM administrator user from step 1. Root with MFA remains the emergency way in.

## 4. Set up your laptop

Install the [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html), and run `pnpm install` at the repository root for the CDK.

Run `aws configure sso` three times, once per account. Use the portal URL, region `us-east-1`, and name the profiles `hamadryad-management`, `hamadryad-dev` and `hamadryad-prod`. When sessions expire, sign in again with `aws sso login --profile <name>`.

Check each one; the account ID printed should match the profile:

```
aws sts get-caller-identity --profile hamadryad-dev
```

Copy `infra/.env.example` to `infra/.env` and fill it in. It is gitignored because the repository is public.

## 5. Deploy the security baseline

```
pnpm cdk deploy management-baseline --profile hamadryad-management
pnpm cdk deploy dev-baseline --profile hamadryad-dev
pnpm cdk deploy prod-baseline --profile hamadryad-prod
```

If the management account already has GuardDuty turned on in `us-east-1`, that stack fails because only one detector is allowed per region. Turn the old one off first.

## 6. Deploy the organization policies

Turn on the organization features the stack relies on. This is needed once. Creating the organization in the console already turns on service control policies, so a `PolicyTypeAlreadyEnabledException` from the second command is fine:

```
aws organizations enable-aws-service-access --service-principal cloudtrail.amazonaws.com --profile hamadryad-management
aws organizations enable-policy-type --root-id <r-…> --policy-type SERVICE_CONTROL_POLICY --profile hamadryad-management
aws organizations enable-policy-type --root-id <r-…> --policy-type S3_POLICY --profile hamadryad-management
```

The stack blocks public S3 access in dev and prod. It leaves out the management account, which is a personal account with unrelated buckets.

```
pnpm cdk deploy management-organization --profile hamadryad-management
```

From here on, dev and prod can only use `us-east-1`, plus services that don't belong to a region. An "explicit deny in a service control policy" error means something needs adding to `infra/lib/organization-policies.ts`. The policy also blocks changes to GuardDuty in those accounts, so detach it temporarily if the baseline's GuardDuty settings ever need to change.

## 7. Set up GitHub

Do this before creating the deploy roles. In the repository's settings:

1. **Your account:** use a passkey or hardware key for two-factor sign-in, and remove personal access tokens, SSH keys and authorized apps you don't recognize or use.
2. **Default branch:** change it to `main`.
3. **Rulesets:**
   - For the `main` branch: require a pull request (zero approvals, since you can't approve your own), and block force pushes and deletion.
   - For `v*` tags: restrict creation, updates and deletion, with the repository admin role allowed to bypass.
4. **Actions → General:** make workflow permissions read-only, and require approval for all outside contributors.
5. **Security:** turn on secret scanning, push protection and Dependabot alerts.
6. **OIDC subject:** opt in to *immutable subject claims*, in the Actions OIDC settings or by setting `use_immutable_subject` through the [REST API](https://docs.github.com/en/rest/actions/oidc). The deploy roles only accept this format, which identifies the repository by a permanent ID, so nobody can gain access by reusing its name.
7. **Environments:**

   | Environment | Deployment branches and tags | Required reviewer | Admin bypass |
   |---|---|---|---|
   | `dev` | branch `main` | none | off |
   | `prod` | tag `v*` | you, with "prevent self-review" off | off |

## 8. Create the deploy roles and bootstrap CDK

The `access` stack creates the GitHub deploy role and the policy that limits what deployments can do. *Bootstrapping* then creates the bucket and roles CDK deploys with, using that policy instead of its default of full administrator access.

```
pnpm cdk deploy dev-access --profile hamadryad-dev
pnpm cdk bootstrap aws://<dev-account-id>/us-east-1 \
  --cloudformation-execution-policies arn:aws:iam::<dev-account-id>:policy/hamadryad-cfn-execution \
  --profile hamadryad-dev
```

Repeat both for prod. **Always include the policy option when bootstrapping again**, or the limit may be lost. If a later sprint's deployment is denied, add the service to `infra/lib/execution-policy.ts` and redeploy the `access` stack yourself.

## 9. Set up DNS

`hamadryad.garden` is registered with Route 53. The registration stays in the account that bought it, and its name servers point to the zone in the prod account. (AWS doesn't allow moving a domain between accounts in its first 14 days, and there's no need to move it later.)

1. In **Route 53 → Registered domains**, check that auto-renew and transfer lock are on. AWS also emails the registrant to verify the address; **if you ignore that email, the domain is suspended.**
2. Deploy dev: `pnpm cdk deploy dev-foundation --profile hamadryad-dev`. It prints four `NameServers`.
3. Put those four in `devNameServers` in `infra/config/environments.ts`. They're public information, so commit them.
4. Deploy prod: `pnpm cdk deploy prod-foundation --profile hamadryad-prod`. It prints four different name servers.
5. In **Registered domains → hamadryad.garden**, replace the name servers with prod's four.
6. Once step 7 works, delete the empty hosted zone that registration created in the account that bought the domain. It's unused and costs $0.50 a month. **Don't delete the zone in the prod account.**
7. Check both; each should list the name servers from its own zone. Changes can take up to two days to spread, though usually much less.

```
dig +short NS hamadryad.garden
dig +short NS dev.hamadryad.garden
```

## 10. Set up email

The foundation stacks already created the email identities and their DNS records. In each account, open **Amazon SES → Identities** in N. Virginia and wait for the domain to show **Verified**. This happens after DNS works.

New accounts are in the SES *sandbox*, where they can only email verified addresses. In each account, choose **Request production access**: transactional mail, with the site's address, explaining that it sends only account invitations and password resets to invited users. AWS usually answers within a day.

## 11. Set up billing reports

In the management account's **Billing and Cost Management**:

- **Cost Anomaly Detection:** AWS often creates a monitor for all services by default. Check that one exists, or create it, and add an email subscription.
- **Budgets Reports:** create a weekly report of the budgets, sent to your email.

These are set up by hand: AWS allows only one all-services monitor per account, so creating it in code would fail where the default exists.

## 12. Check GitHub's access

1. Add these repository secrets. They aren't passwords, but workflow logs are public and GitHub hides secrets there.

   | Secret | Value |
   |---|---|
   | `AWS_DEV_DEPLOY_ROLE_ARN` | The `DeployRoleArn` output of `dev-access` |
   | `AWS_PROD_DEPLOY_ROLE_ARN` | The `DeployRoleArn` output of `prod-access` |
   | `ALERT_EMAIL` | The address in `infra/.env` |

2. With the workflow on `main`, run **Actions → verify-aws-access**.
3. Both jobs should pass: `allowed` gets the dev role through the `dev` environment, and `refused` confirms it can't be used without it. In the `refused` job, an "is not authorized" error is the expected result.

If `allowed` fails with the same error, the immutable subject setting in step 7 is the likely cause.

Once `ci` has run on a pull request, edit the `main` ruleset: turn on **Require status checks to pass** and add `ci`.

## Final checklist

- [ ] Root in the management account has MFA and no access keys
- [ ] Signing in to all three accounts works through the access portal
- [ ] The audit log bucket in the management account contains logs from dev and prod
- [ ] Both domains resolve, and both SES identities are verified
- [ ] SES production access is approved
- [ ] `verify-aws-access` passes
