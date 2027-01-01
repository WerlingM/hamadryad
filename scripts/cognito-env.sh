#!/bin/sh
# Print the sign-in settings for apps/api/.env, read from an environment's deployed auth stack.
# APP_ORIGIN is for `pnpm dev`; the compose stack uses COMPOSE_APP_ORIGIN instead.
# The output includes the client secret, so keep it out of git and chat.
#
#   scripts/cognito-env.sh [aws profile]      default: hamadryad-dev
set -eu
export AWS_PROFILE="${1:-hamadryad-dev}" AWS_REGION=us-east-1 AWS_PAGER=""

output() {
  aws cloudformation describe-stacks --stack-name hamadryad-auth \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
pool=$(output UserPoolId)
client=$(output ClientId)
url=$(output SignInUrl)
secret=$(aws secretsmanager get-secret-value --secret-id "$(output ClientSecretArn)" --query SecretString --output text)

cat <<EOF
COGNITO_USER_POOL_ID=$pool
COGNITO_CLIENT_ID=$client
COGNITO_CLIENT_SECRET=$secret
COGNITO_SIGN_IN_URL=$url
APP_ORIGIN=http://localhost:5173
EOF
