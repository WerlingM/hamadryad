#!/bin/sh
# Invite someone to an environment. Cognito emails them a temporary password that works for 7 days.
# Running it again for someone who hasn't signed in yet sends a new one.
#
#   scripts/invite-user.sh person@example.com [aws profile]      default: hamadryad-dev
set -eu
email="${1:?Usage: scripts/invite-user.sh person@example.com [aws profile]}"
export AWS_PROFILE="${2:-hamadryad-dev}" AWS_REGION=us-east-1 AWS_PAGER=""

pool=$(aws cloudformation describe-stacks --stack-name hamadryad-auth \
  --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" --output text)

resend=""
if status=$(aws cognito-idp admin-get-user --user-pool-id "$pool" --username "$email" \
  --query UserStatus --output text 2>/dev/null); then
  if [ "$status" != FORCE_CHANGE_PASSWORD ]; then
    echo "$email already has an account ($status). To get back in, they can use \"Forgot your password?\"." >&2
    exit 1
  fi
  resend="--message-action RESEND"
fi

# A verified address is what links the person to an existing user of the app with the same one.
# $resend is unquoted so that it disappears when empty.
aws cognito-idp admin-create-user --user-pool-id "$pool" --username "$email" \
  --user-attributes Name=email,Value="$email" Name=email_verified,Value=true \
  --desired-delivery-mediums EMAIL $resend --query User.UserStatus --output text >/dev/null
echo "Invitation sent to $email using $AWS_PROFILE."
