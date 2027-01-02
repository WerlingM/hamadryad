# AWS Deployment Plan

[Docs home](../index.md) · [Developer Guide](index.md)

Plan for running Hamadryad on AWS with two environments, dev and prod, at `hamadryad.garden`. It continues the [sprint roadmap](../../plan.md) as Sprints 14–21. The current self-hosted setup is described in the [deployment guide](deployment.md); this plan replaces it once prod is live.

## Goals and constraints

- **Security first**, then room to scale, then low cost. Cost is kept down by choosing small sizes and leaving out optional extras, never by weakening isolation or encryption.
- **Expected load:** hundreds of users, in one region (`us-east-1`, Northern Virginia). It costs the same as Ohio, is closest to the first users, and is where CloudFront's certificates and firewall have to be, so nothing needs a second region. The trade-off is that it has had more large outages than Ohio.
- **Two environments:**
  - Dev and prod are built from the same infrastructure code.
  - Prod starts empty except for the schema and the plant catalog seed. No data is migrated from the home deployment.
- **Sign-in through Amazon Cognito, with email sent by SES.**
  - Registration is off at launch; self-signup is planned for later.
  - The user pool is set up so OAuth and SAML identity providers can be added.
- **Infrastructure as code:**
  - Written in AWS CDK (TypeScript), in this repository.
  - Secrets live in AWS Secrets Manager; other settings live in the CDK code.
- **Database migrations are run by hand** when a release changes the schema, never automatically when the app starts.
- **Map tile providers are configured per environment**, so you can switch to another compatible provider without rebuilding.

## Architecture

```
                 Route 53 (hamadryad.garden, dev.hamadryad.garden)
                                   │
 Browser ──HTTPS──► CloudFront + WAF ─────────────┬─────► S3: web build + config.json
                                                  │
                    /graphql /auth /uploads /health
                                                  ▼
                              ┌──────── VPC (us-east-1, 2 AZs) ────────┐
                              │ private:  internal ALB ─► ECS Fargate API│──► S3: photos
                              │ isolated: RDS PostgreSQL + PostGIS       │
                              │ public:   NAT gateway (outbound only)    │──► Cognito, ECR
                              └──────────────────────────────────────────┘
 Cognito user pool (managed sign-in pages, auth.hamadryad.garden) ──► SES (email)
```

| Concern | Choice | Reason |
|---|---|---|
| Compute | **ECS on Fargate**, ARM, starting at 1 task of 0.25 vCPU / 0.5 GB | Runs the existing API container with no servers to patch and no Kubernetes to run. EKS costs about $73 a month before it runs anything. Can add tasks or autoscaling later. |
| Database | **RDS for PostgreSQL** with PostGIS, `db.t4g.micro` (dev) and `db.t4g.small` (prod), encrypted, TLS required | Managed backups and point-in-time restore. Multi-AZ is a single setting that starts **off** and can be turned on for prod when uptime matters more than about $25 a month. |
| Web app | **S3 behind CloudFront** | Replaces the nginx container. One address for the app and API means the refresh cookie and CSP stay simple. |
| API origin | **Internal ALB reached through a CloudFront VPC origin** | Nothing in the VPC is reachable from the internet. CloudFront is the only way in, and the WAF sits in front of it. |
| Firewall | **AWS WAF on CloudFront** | AWS managed rule sets (common attacks, known bad inputs, IP reputation) plus a per-IP rate limit. |
| Outbound | **One NAT gateway per environment** | The API needs to reach Cognito and ECR. A free S3 gateway endpoint keeps photo traffic off the NAT. Cheaper NAT instances were considered and rejected because they are servers you have to patch. |
| Secrets | **Secrets Manager** | Holds the RDS credentials (RDS creates and rotates them), the Cognito app-client secret and the photo-URL signing key. Nothing secret goes in git, images or task definitions. |
| Accounts | **AWS Organizations**, three accounts | Your existing account becomes the *management* account, used only for billing, the organization, the domain registration and logs. Dev and prod each get their own account, so a mistake in dev can't touch prod. |
| Human access | **IAM Identity Center** | Gives single sign-on with MFA into each account. There are no IAM users and no long-lived keys. |
| CI access | **GitHub OIDC** | No AWS keys are stored in GitHub. Each account's deploy role trusts only this repository and only the matching GitHub environment (`dev` or `prod`). See [Pipeline security](#pipeline-security). |

### Estimated monthly cost

These are rough us-east-1 list prices before free-tier credits; they will be checked against the first bills.

| Item | Dev | Prod |
|---|---|---|
| RDS instance and storage | ~$14 | ~$26 |
| Fargate (1 task) | ~$8 | ~$8 |
| Internal ALB | ~$17 | ~$17 |
| NAT gateway and its address (plus data) | ~$37 | ~$37 |
| WAF | ~$8 | ~$8 |
| CloudFront, S3, Route 53, Secrets Manager, CloudWatch, GuardDuty | ~$8 | ~$10 |
| **Total** | **~$92** | **~$106** |

Cognito is expected to be free at hundreds of users. Federated (OAuth/SAML) users are billed separately; check current pricing before adding a provider. The domain costs about $15–40 a year depending on the domain ending. To spend less in dev, its API can be scaled to zero and its database stopped outside working hours ([issue #26](https://github.com/WerlingM/hamadryad/issues/26), not part of these sprints).

## How the domain and routing work

This is a short orientation; the [setup guide](aws-account-setup.md) has the full steps.

1. **Registering the domain:**
   - `hamadryad.garden` is registered with Route 53 until December 2029.
   - The registration stays in the account that bought it, and its name servers point at the prod account's zone.
2. **Hosted zone:**
   - A Route 53 *hosted zone* is the list of DNS records for the domain.
   - The prod account holds the zone for `hamadryad.garden`. It hands `dev.hamadryad.garden` to a separate zone in the dev account, so each environment manages its own records.
3. **Certificates:**
   - ACM issues free HTTPS certificates and renews them automatically. It checks you own the domain through a DNS record that CDK creates.
   - CloudFront's certificates must be created in `us-east-1`, which is the region everything else uses too.
4. **Address records:**
   - An *alias* record points `hamadryad.garden` (and `dev.hamadryad.garden`) at CloudFront.
   - CloudFront sends API paths to the ALB and everything else to the web bucket.
   - `auth.` records point at Cognito's sign-in pages.
5. **Email records** (SPF, DKIM and DMARC) let SES send sign-up and password-reset mail from the domain without it landing in spam.

## Photo storage on S3

Photos move from the local `/uploads` folder to a private, encrypted bucket with versioning, one bucket per environment.

### How the app talks to S3

| Option | How it works | Trade-offs |
|---|---|---|
| **A. API in the middle (chosen)** | Uploads still go to `POST /upload`. The API checks the file is really an image (it reads the file's first bytes), then writes it to S3. `GET /uploads/:name` keeps its signed links and streams the object from S3. | This is the smallest change: the browser code doesn't change and the image check stays on the server. Every photo passes through the API, which is fine at this scale. |
| B. Direct upload with presigned URLs | The API hands out a short-lived upload URL, the browser uploads straight to S3, and the API checks the object afterwards. Downloads redirect to a presigned S3 URL. | Takes load off the API, but the server only checks the file after the upload, presigned links change every time so browsers can't cache them, and the S3 domain has to be allowed in the CSP. |
| C. CloudFront signed URLs | Photos are served from a CloudFront path that only reads from the bucket, using CloudFront-signed links. | Best caching and the fastest worldwide, but needs a CloudFront signing key and the most setup. |

Option A is enough for the expected load. B or C is the path to scale later. Whichever is chosen, the API reaches storage through a small *storage driver* interface, so the choice can change without touching the routes.

### Photos in local development

| Option | Trade-offs |
|---|---|
| **Filesystem driver (default)** | `pnpm dev` works offline exactly as it does now. The S3 code path isn't exercised locally. |
| **S3 driver pointed at the dev bucket** | Turned on with one environment variable and an Identity Center login (`aws sso login`). Tests the real S3 code against real AWS. Needs internet access and dev-account credentials. |
| LocalStack or another S3-compatible container | Runs offline. Only the S3 API would be imitated: the storage driver accepts a custom S3 address, so the rest of the AWS setup doesn't need to run locally. It adds another container that has to behave like the real S3. |

The plan builds the first two. Because the driver accepts a custom S3 address, a local S3 imitation can be added later without changing any code.

## Sign-in with Cognito

- **One user pool per environment**, on the Essentials tier:
  - It uses Cognito's managed sign-in pages, styled to match Hamadryad, at `auth.hamadryad.garden`.
  - Email is the username. MFA is optional (an authenticator app), and people turn it on from the app's account page, because Cognito's pages don't offer that; passwords follow a strong policy.
  - Self-signup is off; turning it on is a single CDK setting.
  - Cognito sends its email through SES from `no-reply@hamadryad.garden`.
- **The API stays between the browser and Cognito.** It keeps the current shape: an access token held in browser memory and an httpOnly refresh cookie.
  - `/auth/login` sends the browser to Cognito's sign-in page. It uses PKCE and a state check, which protect the redirect from being hijacked or forged.
  - `/auth/callback` exchanges the sign-in code using the app client's secret, creates or updates the matching `User` row, sets the httpOnly refresh cookie, and returns the browser to the app.
  - `/auth/refresh` exchanges that cookie with Cognito for a fresh access token.
  - `/auth/logout` revokes the refresh token, clears the cookie and signs out of Cognito.
  - No token is ever stored in `localStorage`, and Apollo's refresh-and-retry logic stays as it is.
- **The API checks Cognito's access tokens against Cognito's published signing keys.**
  - Each `User` is linked to a Cognito user ID.
  - Existing users in local dev databases are linked by verified email the first time they sign in.
  - Password hashes, the `login` and `register` mutations, the sign-in rate limits and the JWT secrets are removed.
  - Cognito's own lockout handles repeated failed sign-ins, and the WAF rate limit covers the auth paths.
- **Photo links get their own signing key**, since they're currently signed with a key derived from `JWT_SECRET`.
- **Adding users while registration is off:**
  - An admin invites them through Cognito, and SES sends the invitation email.
  - Their app account is created when they first sign in.
  - The seed no longer creates an admin user.
- **Federated sign-in** (Google, Microsoft, SAML) is added later as identity-provider settings in CDK. Linking a federated login to an existing user is part of [issue #24](https://github.com/WerlingM/hamadryad/issues/24).
- **Local development uses the dev user pool**, with `localhost` allowed as a callback address.

## Configuration at runtime

The web app is built once and the same build is promoted from dev to prod.

- **The `config.json` file:**
  - Each environment's settings come from a `config.json` that CloudFront answers with itself, from the CDK settings. It changes in the same deployment as the security policy, so the two can't disagree.
  - It holds the map style URL, the satellite imagery URL and its attribution.
  - Switching map providers means changing the CDK settings and redeploying; the app doesn't need rebuilding.
- **The Content-Security-Policy:**
  - CloudFront adds it to every response, using the same tile-provider settings, so the CSP always allows exactly the providers in use. This completes a former backlog item.
- **Local dev:**
  - It reads the same file from `apps/web/public`, with the current OpenFreeMap and Esri defaults.

## Migrations, seeding and releases

- **The image no longer migrates when it starts.**
  - Migrations run as a one-off ECS task from the release's image, started by a GitHub workflow that you trigger by hand.
  - Prod needs approval.
  - The catalog seed runs the same way.
- **Safety check before deploying:**
  - Every deploy first runs `prisma migrate status` against the target database.
  - If the release has migrations that haven't been applied, the deploy stops and points to the migrate workflow.
- **Schema changes are written so the old and new versions of the app both work while they're applied:**
  - First add the new columns or tables, then deploy the code that uses them.
  - Remove what's no longer used in a later release.
  - The developer guide will explain this pattern.

## CI/CD (GitHub Actions)

| Workflow | Trigger | What it does |
|---|---|---|
| `ci` | Every pull request, and before each dev deployment | Runs typecheck, the tests and the build, builds the images (without pushing them), and runs `cdk synth`. It has no AWS access. |
| `deploy-dev` | Push to `main`, through the `dev` GitHub environment | Builds the ARM images, pushes them to dev ECR with the commit SHA as the tag, uploads the web build, checks for unapplied migrations, deploys CDK and the ECS service, and clears the CloudFront cache |
| `release-prod` | A `v*` tag, with approval in the `prod` GitHub environment | Copies the tested images to prod ECR by digest, so it's exactly the same image, then does the same steps as dev against prod |
| `database` (migrate, seed and similar) | Started by hand, from `main` for dev or from the release's `v*` tag for prod | Runs the one-off ECS task. Prod needs approval. |

- **Image registries:** each account has its own ECR, with scanning when an image is pushed and old images cleaned up automatically.
- **Dependencies:** Dependabot keeps GitHub Actions and npm packages up to date.

### Pipeline security

The repository is public and on GitHub's free plan. That suits this pipeline: standard runners are free, and on this plan required reviewers, which the prod approval depends on, only work in public repositories. **Making the repository private without a paid plan would remove the prod approval.** Being public also means that anyone can open a pull request and read the workflow logs, so:

- **Pull requests never get AWS access:**
  - `ci` runs with a read-only token and no AWS role. `pull_request_target` is not used.
  - To review infrastructure changes before merging, run `cdk diff` from a laptop.
- **GitHub environments control who can deploy:**
  - `dev` accepts only the `main` branch.
  - `prod` accepts only `v*` tags, requires a reviewer and doesn't let admins bypass the rules. "Prevent self-review" stays off, because a sole maintainer couldn't approve their own releases.
- **AWS trust is exact:**
  - Each deploy role's trust policy matches the full OIDC subject (repository and environment) and the audience, with no wildcards.
  - The repository opts in to GitHub's immutable subject format, which includes its numeric owner and repository IDs, so nobody can gain access by reusing its name.
- **CDK permissions are limited:** by default, CDK's bootstrap lets CloudFormation act as an administrator, which would make any deploy role an administrator too. Both accounts are bootstrapped with a custom execution policy covering only the services this plan uses. Roles created by a deployment must carry a permissions boundary with the same limits.
- **Data is protected from deployments:** a stack policy makes AWS refuse updates that would delete or replace the database, user pool, buckets, image registry or DNS zone.
- **The pipeline can't change its own access:** the deploy roles, their policies and the security baseline are in stacks that only a person can deploy, through single sign-on.
- **Builds and deploys are separate jobs:**
  - The app's dependencies are installed and it's built in jobs without AWS access. Only the deploy job can request an AWS login (`id-token: write`), and the only packages it installs are CDK's.
  - Third-party actions are pinned to full commit SHAs, which Dependabot updates.
- **Logs are treated as public:** workflows don't print secrets, database contents or full `cdk diff` output, and don't upload them as artifacts.
- **The repository is protected:**
  - `main` is the default branch; manual workflows can only be started if they exist there. It requires a pull request with `ci` passing, and blocks force pushes and deletion.
  - Only the maintainer can create, move or delete `v*` tags.
  - Workflow tokens are read-only by default, and workflows from all outside contributors need approval to run.
  - Secret scanning and push protection are on.
- **The maintainer's GitHub account can deploy to AWS**, so it uses a passkey or hardware security key, and unused tokens and SSH keys are removed.

## Operations

- **Alerts:** one SNS topic per account sends email for every alarm.
- **Email delivery:** too many bounces or spam complaints can lead AWS to pause sending, and a bounced invitation would otherwise go unnoticed.
  - Each bounce, complaint or rejected message sends an alert. At this volume, single failures matter more than rates.
  - Alarms on the account's bounce and complaint rates fire before they reach the levels where AWS reviews an account (5% and 0.1%).
  - SES already stops sending to addresses that bounced or complained. The runbook covers checking that list and removing an address once it's fixed.
- **Up/down monitoring:**
  - A Route 53 health check calls `/health` through CloudFront.
  - Alarms also fire when the ALB finds no healthy copy of the API, which includes none running, or too many requests fail, when the API is low on memory, and when RDS is low on CPU headroom, storage or connections.
- **Logs:**
  - Application logs go to CloudWatch Logs, kept 30 days in dev and 90 in prod.
  - The ALB, CloudFront and WAF write their logs to a log bucket.
- **Budget alerts and reports:**
  - Each account has an AWS budget that alerts at 80% and 100% of its forecast, and Cost Anomaly Detection is turned on.
  - A weekly AWS Budgets cost report is emailed.
  - A CloudWatch dashboard per environment shows traffic, errors, latency and database health.
- **Backups:**
  - RDS keeps automated backups with point-in-time restore: 7 days in dev, 30 in prod.
  - Prod has deletion protection, and a final snapshot is taken if the database is ever deleted.
  - Old versions of photos are kept for 30 days.
  - Copying backups to a separate account is [issue #28](https://github.com/WerlingM/hamadryad/issues/28).
- **Security baseline:**
  - Organization-wide:
    - Root accounts have MFA and are otherwise unused.
    - An organization-wide CloudTrail log is written to a locked log bucket in the management account.
    - GuardDuty and IAM Access Analyzer are on.
    - S3 public access is blocked for the dev and prod accounts. The management account is left out because it's a personal account with unrelated buckets.
  - Policies applied to every account (service control policies):
    - Only `us-east-1` can be used, plus services that don't belong to a region.
    - Accounts can't leave the organization.
    - CloudTrail and GuardDuty can't be turned off.

## Repository layout

The infrastructure lives in this repository, under `infra/`, as a new workspace package. With one person maintaining it, an app change and the infrastructure it needs land in the same commit, and the pipeline sits next to the code it builds. A separate repository only pays off when a different team owns the infrastructure.

```
infra/
  bin/          CDK app: one set of stacks per environment
  lib/          stacks: organization, baseline, access, foundation (DNS, SES), storage, network, database, alerts, auth, tasks, service, edge, monitoring
  config/       per-environment settings (sizes, domains, tile providers, retention)
  test/         checks on the security-critical parts of the templates
.github/workflows/
```

## Sprints

Each sprint ends with something working and documented. Steps marked *(manual)* are done once, by hand, in the AWS console or CLI, and the guide written in that sprint covers them.

### Sprint 14 — AWS foundation

**Complete.** Every step of the [setup guide](aws-account-setup.md) is done. Both domains resolve and are verified for email, SES production access is approved in both accounts, and GitHub can assume the dev role only from the `dev` environment.

- *(Manual)* Accounts and access:
  - Secure the root user of your existing account and turn on AWS Organizations.
  - Create the dev and prod accounts and set up IAM Identity Center with MFA.
- Organization security:
  - Set up the organization CloudTrail log, GuardDuty, Access Analyzer and the account-wide S3 public-access block.
  - Apply the service control policies listed under the security baseline above.
- *(Manual)* Domain:
  - Register `hamadryad.garden` with Route 53 (done).
  - Point its name servers at the prod zone, and hand `dev.` to the dev account's zone.
- SES:
  - Create the domain identity with DKIM, SPF and DMARC.
  - *(Manual)* Ask AWS to move SES out of its sandbox (a support request that takes about a day, so it's started early).
- CDK setup:
  - Create the `infra/` package and bootstrap CDK in both accounts, with the restricted execution policy.
  - Create the GitHub OIDC deploy roles, each limited to its own GitHub environment.
- *(Manual)* GitHub hardening, done before the deploy roles are created:
  - Change the default branch from `feature/sprint1-scaffolding` to `main`.
  - Secure the maintainer's account, and apply the repository settings listed under [Pipeline security](#pipeline-security). The required `ci` check is added in Sprint 20, once that workflow exists.
  - Create the `dev` and `prod` environments with their rules.
- Billing: budgets, Cost Anomaly Detection and the weekly cost report.
- Docs: the account and domain setup guide, written for someone new to AWS.
- **Done when:**
  - You can sign in to both accounts through SSO.
  - `cdk deploy` of the foundation stack works from a laptop.
  - The domain resolves through Route 53.
  - SES has verified the domain.
  - A test workflow can assume the dev role from the `dev` environment, and is refused without it.

### Sprint 15 — Network and data

**Complete in dev.** A one-off task in the API's security group connected to the database over verified TLS, and a connection without TLS was refused. Prod is deployed in Sprint 21.

- **Network:** a VPC across two AZs, with public, private and isolated subnets, a NAT gateway, an S3 gateway endpoint and VPC flow logs.
- **Database:**
  - RDS PostgreSQL with PostGIS, encrypted and with TLS required.
  - Its credentials are created and stored by RDS in Secrets Manager.
  - Backups and deletion protection follow the settings above.
- **Storage and registries:** the photo bucket, the web bucket, the log bucket, and ECR repositories.
- **Done when:**
  - Dev's storage, network and database are deployed. Prod's wait until Sprint 21, because nothing uses them before launch and they cost about $63 a month.
  - An ECS Exec session or a one-off task can connect to the database over TLS.

### Sprint 16 — App readiness for AWS

**Complete.** Tested with the built images against a database set up like RDS and the dev photo bucket, and in a browser with the security policy on. The images also moved from Node 20 to 24, because Node 20 no longer gets security fixes and the AWS SDK is dropping it.

- Photos and secrets:
  - The storage driver, with filesystem and S3 implementations; the S3 one accepts a custom address.
  - A separate photo-link signing key.
- Database access:
  - The app gets its own database login that can read and change data but not the schema. Migrations use the main login.
  - RDS changes the main login's password every 7 days, so anything using it reads the password from Secrets Manager when it connects, not once at startup.
- Configuration and the CSP:
  - Runtime `config.json`, including the map tile provider settings; local dev uses the current defaults.
  - The CSP is built from that configuration.
- Migrations and seeding:
  - Migrations are taken out of the container start command.
  - A catalog-only seed mode is added.
  - The compose instructions are updated so migrations are run by hand there too.
- `/health` reports whether the database is reachable.
- **Done when:**
  - Local dev works with both storage drivers; the S3 one is tested against the dev bucket.
  - Changing the tile settings changes the map without a rebuild.
  - Typecheck and the build pass.

### Sprint 17 — Cognito, part 1: user pool and API

**Complete in dev.** Sign-in, refresh, sign-out and account linking were tested in a browser against the dev user pool, and bounce, complaint and alarm alerts were delivered. The login page's handoff to Cognito moved here from Sprint 18, because removing the old sign-in would have left the app unusable. Prod gets its user pool and alerts in Sprint 21.

- CDK:
  - User pool with SES email and a confidential app client whose secret is in Secrets Manager.
  - The SNS alert topic and the bounce and complaint alerts described under [Operations](#operations), in place before the first email is sent.
  - Managed sign-in domain: Cognito's own address for dev to start with; custom domains come in Sprint 19, once the parent addresses exist.
- API:
  - The `/auth/login`, `/auth/callback`, `/auth/refresh` and `/auth/logout` routes.
  - Checking Cognito tokens.
  - Linking each `User` to a Cognito ID, including the database migration and linking existing local users by email.
- Removing the old sign-in:
  - Remove password sign-in, `register`, the sign-in rate limits and the JWT secrets.
  - Update the seed and `.env.example` to match.
- **Done when:**
  - Local API sign-in, refresh and sign-out work against the dev user pool.
  - Old access tokens are rejected.
  - Test messages to the SES mailbox simulator's bounce and complaint addresses each produce an alert email.

### Sprint 18 — Cognito, part 2: web app and user admin

**Complete in dev.** Invitations, password reset, and turning two-step sign-in on and off were tested against the dev user pool. Cognito's pages can't turn on MFA when it's optional, so the app gained an account page for it. Inviting people and the other admin tasks are in [Managing users](users.md).

- Web app:
  - Finish the sign-in and sign-out flows. The basic handoff to Cognito's sign-in page was done in Sprint 17.
  - Sessions keep working across reloads.
- Cognito pages: styled to match the app, with optional MFA, plus password reset and account recovery through SES email.
- User admin:
  - A documented way to invite users.
  - A setting to turn self-signup on later.
  - Notes on adding a federated identity provider.
- Docs: update the user guide (sign-in, MFA, password reset), the API docs and the architecture docs.
- **Done when:**
  - An invited user gets the email, sets a password, signs in and sees their homes.
  - A password reset and MFA setup both work.

### Sprint 19 — Compute and edge

**Complete in dev.** Sign-in, maps, plantings, photos and plan sheets were tested in a browser at `https://dev.hamadryad.garden`. The load balancer, database and buckets refuse direct connections, and the firewall blocks sample attacks. One-off database tasks got their own stack, so a release's migrations can be checked before its API starts. How to deploy is in [Deploying to AWS](aws-deploy.md).

- The ECS service and task definition:
  - ARM, with secrets injected from Secrets Manager.
  - Task permissions limited to the photo bucket and the app's own secrets. They include listing the bucket, without which S3 reports a missing photo as "access denied".
  - A generated secret for the app's own database login, which the migration task creates with `appLogin.js`.
  - `/health` fails when the database is down, so the health check needs enough tolerance that a brief database restart doesn't replace working tasks.
- Edge and DNS:
  - Internal ALB, CloudFront with the VPC origin and the web bucket, and the WAF.
  - Certificates, DNS records and the custom `auth.` sign-in domains.
  - Security headers and the CSP.
- First dev deploy from a laptop: run migrations, seed the catalog, then invite the first user.
- **Done when:**
  - `https://dev.hamadryad.garden` works end to end: sign-in, map, plantings, photo upload and viewing, and plan sheets.
  - Nothing in the VPC can be reached except through CloudFront.

### Sprint 20 — CI/CD

**Complete.** Merging to `main` deployed dev with no manual steps, and a test tag waited for approval before signing in to AWS. The stop for an unapplied migration was tested in a rehearsal of the deploy script, not in a real deployment. `ci` uses no AWS access or secrets, but hasn't been run from a real fork.

- The `ci`, `deploy-dev`, `release-prod` and `database` workflows and the unapplied-migrations check, following the [Pipeline security](#pipeline-security) rules.
- Make `ci` a required check on `main`.
- ECR scanning and automatic cleanup of old images; Dependabot.
- Docs: the release process, including how to ship schema changes safely.
- **Done when:**
  - A merge to `main` deploys dev with no manual steps.
  - A tag produces a prod release that waits for approval.
  - A deploy with an unapplied migration stops with a clear message.
  - A pull request from a fork runs `ci` without any AWS access.

### Sprint 21 — Operations and prod launch

- Monitoring: the remaining alarms, the health check, the dashboards and log retention. Alarms use the SNS topic from Sprint 17.
- Prod stand-up through the pipeline: deploy storage, network, database and the remaining stacks, then migrate, seed the catalog and invite the first users.
- Restore drill: restore prod's database to a point in time into a scratch instance, and recover a deleted photo version.
- Docs:
  - Rewrite the [deployment guide](deployment.md) for AWS, with runbooks for deploying, rolling back, restoring, rotating secrets, and responding to an alarm or an email bounce.
  - The self-hosted compose stack is kept for local development only.
- **Done when:**
  - `https://hamadryad.garden` is live.
  - The alarm emails have been tested.
  - The restore drill has been documented.
  - The first cost report has been compared with the estimate above.

## Later

Ideas for after these sprints are [GitHub issues labeled "aws"](https://github.com/WerlingM/hamadryad/issues?q=is%3Aissue+label%3Aaws).
