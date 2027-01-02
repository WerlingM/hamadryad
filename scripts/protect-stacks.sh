#!/bin/sh
# Stop deployments from deleting or replacing what can't be recreated: the database, sign-in
# accounts, buckets, images and DNS zone. Run once per environment, after its first deployment.
# An update that tries fails and rolls back, so a careless merge can't lose data.
#
#   scripts/protect-stacks.sh dev|prod
set -eu
. "$(dirname "$0")/aws-env.sh"
policy='{"Statement":[
  {"Effect":"Allow","Principal":"*","Action":"Update:*","Resource":"*"},
  {"Effect":"Deny","Principal":"*","Action":["Update:Replace","Update:Delete"],"Resource":"*",
   "Condition":{"StringEquals":{"ResourceType":["AWS::RDS::DBInstance","AWS::Cognito::UserPool",
     "AWS::S3::Bucket","AWS::ECR::Repository","AWS::Route53::HostedZone"]}}}]}'
for stack in foundation storage database auth; do
  aws cloudformation set-stack-policy --stack-name "hamadryad-$stack" --stack-policy-body "$policy"
  echo "Protected hamadryad-$stack"
done
