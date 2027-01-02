# Shared by the AWS scripts, which load it with ".". Picks the account and looks up stack outputs.
# On GitHub the workflow has already signed in, so there is no profile to pick.
export AWS_REGION=us-east-1 AWS_PAGER=""
environment="${1:?Usage: $(basename "$0") dev|prod ...}"
case "$environment" in dev | prod) ;; *) echo "The environment must be dev or prod" >&2; exit 2 ;; esac
if [ -n "${GITHUB_ACTIONS:-}" ]; then unset AWS_PROFILE; else export AWS_PROFILE="hamadryad-$environment"; fi

# Print one output of a stack: output <stack> <name>
output() {
  aws cloudformation describe-stacks --stack-name "hamadryad-$1" \
    --query "Stacks[0].Outputs[?OutputKey=='$2'].OutputValue" --output text
}

# Print a message that GitHub also shows on the run's summary page.
warn() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::warning::$*"; else echo "Warning: $*" >&2; fi
}

# The same for an error, then stop.
fail() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::error::$*"; else echo "$*" >&2; fi
  exit 1
}
