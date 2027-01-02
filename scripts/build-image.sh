#!/bin/sh
# Build the API image for AWS, which runs ARM processors. On an Intel or AMD computer this needs an
# emulator (qemu-user-static).
#
#   scripts/build-image.sh <name:tag>
set -eu
cd "$(dirname "$0")/.."

# The ARM base image has its own name, so it doesn't replace the one local builds use. Without the
# cache, because cached layers would miss newer security fixes.
podman build --platform linux/arm64 --pull=always --no-cache \
  --build-arg NODE_IMAGE=docker.io/arm64v8/node:24-alpine \
  -t "${1:?Usage: scripts/build-image.sh <name:tag>}" -f apps/api/Dockerfile .
