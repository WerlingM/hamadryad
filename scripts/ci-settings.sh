#!/bin/sh
# For the GitHub workflows: get the account IDs from the deploy roles' ARNs, hide them in the log,
# and pass them to later steps. Fails if a repository secret is missing.
set -eu
for name in DEV PROD; do
  eval "arn=\${AWS_${name}_DEPLOY_ROLE_ARN:-}"
  id=$(echo "$arn" | cut -d: -f5)
  echo "$id" | grep -qE '^[0-9]{12}$' || { echo "::error::The secret AWS_${name}_DEPLOY_ROLE_ARN is missing or wrong"; exit 1; }
  echo "::add-mask::$id"
  echo "${name}_ACCOUNT_ID=$id" >>"$GITHUB_ENV"
done
[ -n "${ALERT_EMAIL:-}" ] || { echo "::error::The secret ALERT_EMAIL is missing"; exit 1; }
