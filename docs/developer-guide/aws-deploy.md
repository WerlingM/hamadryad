# Deploying to AWS

[Developer guide](index.md)

How to put a commit on an AWS environment from a laptop. Sprint 20 automates this with GitHub Actions. The design and its reasons are in the [AWS deployment plan](aws-deployment-plan.md), and the one-time account setup is in [AWS account and domain setup](aws-account-setup.md).

## What runs where

| Stack | Holds | Changes |
|---|---|---|
| `foundation` | DNS zone, email, HTTPS certificate | Rarely |
| `storage` | Buckets for photos, the web app and logs; the image registry | Rarely |
| `network`, `database` | The private network and PostgreSQL | Rarely |
| `alerts`, `auth` | Alert emails and the Cognito user pool | Rarely |
| `tasks` | The ECS cluster and the one-off database task | Every release |
| `service` | The API and its private load balancer | Every release |
| `edge` | CloudFront, the firewall, security headers, DNS addresses, the sign-in pages' address | When their settings change |

A visitor's request goes to CloudFront, through the firewall, and then to the web bucket or the API. The load balancer has no public address and accepts only CloudFront.

## Before the first deploy

- Sign in with `aws sso login --profile hamadryad-dev`.
- The images are for ARM processors. To build them on an Intel or AMD computer, install an emulator: `sudo apt install qemu-user-static` on Ubuntu.
- Deploy the stacks that change rarely, from `infra/`, in the order of the table: `pnpm exec cdk deploy dev-foundation --exclusively --profile hamadryad-dev`, and so on. Check first with `cdk diff`.

## Deploying a commit

Commit first, because the image is tagged with the commit. Then run:

```sh
scripts/deploy.sh dev
```

It builds and pushes the API image, checks the database for missing migrations, then updates the API, CloudFront and the web app. ECS starts the new API before stopping the old one, and goes back to the old one if the new one never becomes healthy.

**If a migration is missing, it stops before changing the running app.** Apply it, then deploy again:

```sh
scripts/run-task.sh dev migrate
scripts/deploy.sh dev
```

On a new environment that always happens once. Load the plant catalog afterwards with `scripts/run-task.sh dev seed`, then [invite people](users.md).

The old API keeps running while a migration is applied, so a migration must not break it. Add columns and tables in one release, and remove what's unused in a later one.

## When something goes wrong

| Problem | Where to look |
|---|---|
| The address isn't found just after the first deploy | A computer that looked it up too early remembers the failure for up to 15 minutes |
| The API won't start, or answers with errors | `aws logs tail /hamadryad/api --follow --profile hamadryad-dev --region us-east-1` |
| A database task failed | `scripts/run-task.sh` shows its log, which is also in `/hamadryad/tasks` |
| Someone gets a 403 page from CloudFront | The firewall may have blocked them. Its log, `aws-waf-logs-hamadryad`, names the rule. |
| `/health` answers 503 | The API is running but can't reach the database |
| The API can't sign in to the database | Run `scripts/run-task.sh dev login`, which resets the app's login to the password in Secrets Manager |

To go back to an earlier version, check out its commit and deploy it. This doesn't undo migrations.

## Changing map providers

Set `webConfig` for the environment in `infra/config/environments.ts` and deploy its `edge` stack. CloudFront serves the settings as `config.json` and builds the Content-Security-Policy from them, so the two always match. Environments without it use the same providers as local development.
