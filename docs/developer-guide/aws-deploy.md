# Deploying to AWS

[Developer guide](index.md)

How changes reach AWS: GitHub deploys every merge to dev, and a version tag releases to prod. The design and its reasons are in the [AWS deployment plan](aws-deployment-plan.md), and the one-time account setup is in [AWS account and domain setup](aws-account-setup.md).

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
| `monitoring` | The site check, alarms and dashboard | When their settings change |

A visitor's request goes to CloudFront, through the firewall, and then to the web bucket or the API. The load balancer has no public address and accepts only CloudFront.

## Deploying to dev

Merge a pull request. The `deploy-dev` workflow runs the checks again on the merged code, builds it, updates the infrastructure, then the API and the web app. ECS starts the new API before stopping the old one, and goes back to the old one if the new one never becomes healthy.

If the pull request changes `infra/`, look at `pnpm exec cdk diff` from a laptop before merging. The pipeline doesn't show one, because its log is public.

## Applying a migration

**If a migration is missing, the deployment stops before changing the running app,** and the run's summary says so. Then:

1. In **Actions → database**, choose **Run workflow** from `main` with the task `migrate`. For prod, choose the release's tag instead of `main`.
2. Open the stopped deployment and choose **Re-run failed jobs**.

The same workflow loads new plants into the catalog (`seed`) and lists missing migrations (`status`).

The old API keeps running while a migration is applied, so a migration must not break it:

| To do this | First release | Later release |
|---|---|---|
| Add a column | Add it, either optional or with a default | Make it required, once every row has a value |
| Rename a column or change its type | Add the new one, write to both and copy the old values | Stop using the old one, then remove it in a third release |
| Remove a column or table | Stop using it in the code | Remove it |

## Releasing to prod

1. Check that the commit works in dev.
2. Tag it and push the tag: `git tag v1.2.0 <commit>`, then `git push origin v1.2.0`.
3. In **Actions → release-prod**, open the run and approve it.

Prod gets a copy of the exact image that was tested in dev, so only commits that were deployed there can be released. To go back to an earlier version, open its `release-prod` run and choose **Re-run all jobs**, or tag its commit again with a new version. This doesn't undo migrations.

## Deploying from a laptop

For when GitHub isn't available, or for a new environment's first deployment.

- Sign in with `aws sso login --profile hamadryad-dev`, and have `infra/.env` filled in.
- To build ARM images on an Intel or AMD computer, install an emulator: `sudo apt install qemu-user-static` on Ubuntu.
- Commit your changes, because the image is tagged with the commit.

```sh
scripts/deploy.sh dev
scripts/run-task.sh dev migrate    # only if the deployment asks for it; then deploy again
```

On a new environment, also load the catalog with `scripts/run-task.sh dev seed`, run `scripts/protect-stacks.sh dev`, and [invite people](users.md). `protect-stacks.sh` makes AWS refuse any deployment that would delete or replace the database, sign-in accounts, buckets, images or DNS zone.

The `access` stack holds the pipeline's own permissions, so only a person can deploy it: `pnpm exec cdk deploy dev-access --profile hamadryad-dev`, from `infra/`.

## Monitoring

Each environment emails an alert when something fails, and another when it's over:

| Alarm | Meaning | First step |
|---|---|---|
| `SiteDown` | The public address stopped answering `/health`, checked from three places | If `NoHealthyApi` is also on, start there. Otherwise look at CloudFront, the firewall's log and DNS. |
| `NoHealthyApi` | No copy of the API has been healthy for 3 minutes | The API's log, then the service's events in ECS |
| `ApiErrors` | 5 or more requests failed within 5 minutes | The API's log |
| `ApiMemory` | Over 85% of the API's memory used for 15 minutes | Give the task more memory (`taskSize` in `infra/lib/tasks-stack.ts`) |
| `DatabaseCpu`, `DatabaseConnections` | The database has been near its limits for 15 minutes | The dashboard shows when it started and what else changed. If it's ordinary growth, set a larger `instanceType`. |
| `DatabaseStorage` | Under 2 GiB free for 30 minutes, although AWS should have added space | The database's events in RDS |

The **hamadryad** dashboard, under **CloudWatch → Dashboards**, shows the alarms with traffic, errors, response times and the database. Alerts about email delivery are described in the [plan](aws-deployment-plan.md#operations).

## When something goes wrong

| Problem | Where to look |
|---|---|
| The address isn't found just after the first deploy | A computer that looked it up too early remembers the failure for up to 15 minutes |
| The API won't start, or answers with errors | `aws logs tail /hamadryad/api --follow --profile hamadryad-dev --region us-east-1` |
| A database task failed | The `database` run shows its log, which is also in `/hamadryad/tasks` |
| A deployment warns about the image scan | **ECR → hamadryad-api** lists the findings. Rebuilding usually clears them, because the image takes system updates when it's built. |
| "Action denied by stack policy" | The change would replace or delete something protected. Rework it, or lift the protection on purpose. |
| Someone gets a 403 page from CloudFront | The firewall may have blocked them. Its log, `aws-waf-logs-hamadryad`, names the rule. |
| `/health` answers 503 | The API is running but can't reach the database |
| The API can't sign in to the database | Run the `database` workflow with `login`, which resets the app's login to the password in Secrets Manager |

## Changing map providers

Set `webConfig` for the environment in `infra/config/environments.ts` and merge it. CloudFront serves the settings as `config.json` and builds the Content-Security-Policy from them, so the two always match. Environments without it use the same providers as local development.
