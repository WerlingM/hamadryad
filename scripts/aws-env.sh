# Shared by the AWS scripts, which load it with ".". Picks the account and looks up stack outputs.
# A pipeline that already has credentials sets AWS_PROFILE to nothing.
export AWS_REGION=us-east-1 AWS_PAGER=""
environment="${1:?Usage: $(basename "$0") dev|prod ...}"
case "$environment" in dev | prod) ;; *) echo "The environment must be dev or prod" >&2; exit 2 ;; esac
if [ "${AWS_PROFILE-unset}" = "" ]; then unset AWS_PROFILE; else export AWS_PROFILE="hamadryad-$environment"; fi

# Print one output of a stack: output <stack> <name>
output() {
  aws cloudformation describe-stacks --stack-name "hamadryad-$1" \
    --query "Stacks[0].Outputs[?OutputKey=='$2'].OutputValue" --output text
}
