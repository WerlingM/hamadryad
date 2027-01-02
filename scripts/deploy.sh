#!/bin/bash
# Deploy a commit: update the infrastructure, publish the API image, check for missing migrations,
# then update the API and the web app. Used by the GitHub workflows, and from a laptop when needed.
# Safe to run again. It stops before changing the running app if the database needs a migration.
#
#   scripts/deploy.sh dev|prod
#
# The pipeline builds beforehand, in a job without AWS access, and passes the results as
# IMAGE_ARCHIVE (see publish-image.sh) and WEB_DIST, the web app's built files.
set -euo pipefail
. "$(dirname "$0")/aws-env.sh"
cd "$(dirname "$0")/.."

# Without these, CDK would use placeholders meant for tests.
if [ ! -f infra/.env ]; then : "${DEV_ACCOUNT_ID:?}" "${PROD_ACCOUNT_ID:?}" "${ALERT_EMAIL:?}"; fi
# The tag says which code is running, so the code must be committed.
[ -z "$(git status --porcelain)" ] || fail "Commit your changes first: the image is tagged with the commit."
tag=$(git rev-parse HEAD)

# Stack outputs are left out, because the pipeline's log is public.
cdk() {
  (cd infra && pnpm exec cdk deploy "$@" --exclusively --require-approval never --progress events \
    ${AWS_PROFILE:+--profile "$AWS_PROFILE"}) 2>&1 | grep -vE '^(dev|prod)-[a-z]+\.[A-Za-z0-9]+ = '
}

cdk "$environment"-{foundation,storage,network,database,alerts,auth}
scripts/publish-image.sh "$environment" "$tag"
cdk "$environment-tasks" --parameters "hamadryad-tasks:ImageTag=$tag"
scripts/run-task.sh "$environment" status ||
  fail "Stopped before changing the app: the database isn't ready for this release. If migrations are listed above, run the database workflow with \"migrate\" (or scripts/run-task.sh $environment migrate), then run this again."
cdk "$environment-service" --parameters "hamadryad-service:ImageTag=$tag"
cdk "$environment"-{edge,monitoring}

if [ -z "${WEB_DIST:-}" ]; then
  pnpm --filter @hamadryad/web run build
  WEB_DIST=apps/web/dist
fi
# Files with a hash in their name first, so a page never refers to one that isn't there yet. Old
# ones stay, for pages already open. config.json isn't uploaded: CloudFront answers for it.
web="s3://$(output storage WebBucketName)"
aws s3 cp "$WEB_DIST/assets" "$web/assets" --recursive --only-show-errors \
  --cache-control "public, max-age=31536000, immutable"
aws s3 cp "$WEB_DIST" "$web" --recursive --only-show-errors --cache-control no-cache \
  --exclude "assets/*" --exclude config.json --exclude index.html --exclude "*.webmanifest" --exclude "*.map"
aws s3 cp "$WEB_DIST/manifest.webmanifest" "$web/" --only-show-errors --cache-control no-cache \
  --content-type application/manifest+json
aws s3 cp "$WEB_DIST/index.html" "$web/" --only-show-errors --cache-control no-cache
aws cloudfront create-invalidation --distribution-id "$(output edge DistributionId)" \
  --paths '/*' --query Invalidation.Status --output text

url=$(output edge Url)
curl -sf --retry 5 --retry-all-errors --max-time 15 "$url/health" || fail "$url isn't answering."
echo; echo "Deployed $tag to $url"
