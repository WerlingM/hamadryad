#!/bin/sh
# Deploy a commit: build and push the API image, check for missing migrations, then update the API
# and the web app. Safe to run again. It stops before changing the running app if the database needs
# a migration. The network, storage, database and sign-in stacks are deployed separately.
#
#   scripts/deploy.sh dev
set -eu
. "$(dirname "$0")/aws-env.sh"
cd "$(dirname "$0")/.."

# The tag says which code is running, so the code must be committed.
if [ -n "$(git status --porcelain)" ]; then
  echo "Commit your changes first: the image is tagged with the commit." >&2
  exit 1
fi
tag=$(git rev-parse HEAD)
repository=$(output storage ApiRepositoryUri)

if aws ecr describe-images --repository-name hamadryad-api --image-ids "imageTag=$tag" >/dev/null 2>&1; then
  echo "Image $tag is already in the registry."
else
  # The ARM base image has its own name, so it doesn't replace the one local builds use. Without the
  # cache, because cached layers would miss newer security fixes.
  podman build --platform linux/arm64 --pull=always --no-cache \
    --build-arg NODE_IMAGE=docker.io/arm64v8/node:24-alpine \
    -t "$repository:$tag" -f apps/api/Dockerfile .
  aws ecr get-login-password | podman login --username AWS --password-stdin "${repository%%/*}"
  podman push "$repository:$tag"
fi

cdk() {
  (cd infra && pnpm exec cdk deploy "$@" --exclusively --require-approval never ${AWS_PROFILE:+--profile "$AWS_PROFILE"})
}
cdk "$environment-tasks" --parameters "hamadryad-tasks:ImageTag=$tag"
if ! scripts/run-task.sh "$environment" status; then
  echo "The database isn't ready for this release. Run: scripts/run-task.sh $environment migrate" >&2
  echo "Then run this again." >&2
  exit 1
fi
cdk "$environment-service" --parameters "hamadryad-service:ImageTag=$tag"
cdk "$environment-edge"

# Files with a hash in their name first, so a page never refers to one that isn't there yet. Old
# ones stay, for pages already open. config.json isn't uploaded: CloudFront answers for it.
pnpm --filter @hamadryad/web run build
web="s3://$(output storage WebBucketName)"
aws s3 cp apps/web/dist/assets "$web/assets" --recursive --only-show-errors \
  --cache-control "public, max-age=31536000, immutable"
aws s3 cp apps/web/dist "$web" --recursive --only-show-errors --cache-control no-cache \
  --exclude "assets/*" --exclude config.json --exclude index.html --exclude "*.webmanifest" --exclude "*.map"
aws s3 cp apps/web/dist/manifest.webmanifest "$web/" --only-show-errors --cache-control no-cache \
  --content-type application/manifest+json
aws s3 cp apps/web/dist/index.html "$web/" --only-show-errors --cache-control no-cache
aws cloudfront create-invalidation --distribution-id "$(output edge DistributionId)" \
  --paths '/*' --query Invalidation.Status --output text
echo "Deployed $tag to $(output edge Url)"
