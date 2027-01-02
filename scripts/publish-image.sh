#!/bin/sh
# Put a commit's API image in an environment's registry, if it isn't there yet, and report what
# AWS's scan finds. Dev's image is built here, or loaded from IMAGE_ARCHIVE if the pipeline has
# already built it. Prod's is copied from dev, so prod runs exactly what was tested.
#
#   scripts/publish-image.sh dev|prod <commit>
set -eu
. "$(dirname "$0")/aws-env.sh"
tag="${2:?Usage: scripts/publish-image.sh dev|prod <commit>}"
repository=$(output storage ApiRepositoryUri)

# Sign in to a registry: login <tool> <registry>
login() {
  aws ecr get-login-password | "$1" login --username AWS --password-stdin "$2" >/dev/null
}

if aws ecr describe-images --repository-name hamadryad-api --image-ids "imageTag=$tag" >/dev/null 2>&1; then
  echo "Image $tag is already in the registry."
elif [ "$environment" = prod ]; then
  source="${DEV_ACCOUNT_ID:?}.dkr.ecr.$AWS_REGION.amazonaws.com"
  login skopeo "$source"
  login skopeo "${repository%%/*}"
  skopeo copy --preserve-digests "docker://$source/hamadryad-api:$tag" "docker://$repository:$tag" ||
    fail "Couldn't copy the image for $tag from dev. Release a commit that was deployed to dev."
else
  if [ -n "${IMAGE_ARCHIVE:-}" ]; then
    podman load -q -i "$IMAGE_ARCHIVE"
    podman tag "localhost/hamadryad-api:$tag" "$repository:$tag"
  else
    "$(dirname "$0")/build-image.sh" "$repository:$tag"
  fi
  login podman "${repository%%/*}"
  podman push -q "$repository:$tag"
fi

scan="--repository-name hamadryad-api --image-id imageTag=$tag"
# The scan only exists a few seconds after the upload, and waiting for it fails until then.
for _ in 1 2 3 4 5 6; do
  aws ecr describe-image-scan-findings $scan >/dev/null 2>&1 && break
  sleep 5
done
aws ecr wait image-scan-complete $scan || warn "The image scan hasn't finished. Check it in the ECR console."
serious=$(aws ecr describe-image-scan-findings $scan --output text \
  --query "length(imageScanFindings.findings[?severity=='CRITICAL' || severity=='HIGH'] || \`[]\`)" || echo unknown)
[ "$serious" = 0 ] || warn "Serious findings in the image scan: $serious. Details are in the ECR console."
