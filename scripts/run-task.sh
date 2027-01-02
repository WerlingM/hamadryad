#!/bin/sh
# Run a one-off database task on AWS, show its log and exit with its result.
#
#   scripts/run-task.sh dev status      are there migrations this release needs?
#   scripts/run-task.sh dev migrate     apply them, then update the app's database login
#   scripts/run-task.sh dev login       only create or update the app's database login
#   scripts/run-task.sh dev seed        load the plant catalog (existing species are kept)
#
# It runs the image of the last deployment, even one that stopped for a missing migration.
set -eu
. "$(dirname "$0")/aws-env.sh"

family=$(output tasks TaskFamily)
image=$(aws ecs describe-task-definition --task-definition "$family" \
  --query 'taskDefinition.containerDefinitions[0].image' --output text)
commit=$(git -C "$(dirname "$0")" rev-parse HEAD)
if [ "${image##*:}" != "$commit" ]; then
  [ -z "${GITHUB_ACTIONS:-}" ] || fail "$environment has ${image##*:}, not $commit. Deploy this commit first."
  warn "Using the deployed image, ${image##*:}, which isn't the commit you have checked out."
fi

run() {
  network="awsvpcConfiguration={subnets=[$(output network PrivateSubnetIds)],securityGroups=[$(output network ApiSecurityGroupId)],assignPublicIp=DISABLED}"
  arn=$(aws ecs run-task --cluster hamadryad --task-definition "$family" --launch-type FARGATE \
    --network-configuration "$network" --query 'tasks[0].taskArn' --output text \
    --overrides "{\"containerOverrides\":[{\"name\":\"task\",\"command\":$1}]}")
  echo "Running $1..."
  aws ecs wait tasks-stopped --cluster hamadryad --tasks "$arn"
  aws logs tail /hamadryad/tasks --since 1h --format short --log-stream-names "database/task/${arn##*/}" |
    grep -v 'Datasource "db"' || true
  result=$(aws ecs describe-tasks --cluster hamadryad --tasks "$arn" \
    --query 'tasks[0].[containers[0].exitCode, stoppedReason]' --output text)
  [ "$(echo "$result" | cut -f1)" = 0 ] || { echo "Failed: $result" >&2; return 1; }
}

case "${2:-}" in
  status) run '["node","dist/cli/migrate.js","status"]' ;;
  migrate)
    run '["node","dist/cli/migrate.js","deploy"]'
    run '["node","dist/cli/appLogin.js"]'
    ;;
  login) run '["node","dist/cli/appLogin.js"]' ;;
  seed) run '["node","seed/prisma/seed.js","--catalog-only"]' ;;
  *) echo "Usage: scripts/run-task.sh dev|prod status|migrate|login|seed" >&2; exit 2 ;;
esac
