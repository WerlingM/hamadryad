/**
 * @file Content of the AWS Organizations policies: a guardrail that limits regions and protects
 * auditing, and a block on public S3 access. organization-stack.ts attaches them.
 */

import { region } from '../config/settings';

/** Services whose API calls aren't tied to a region (AWS reports them as us-east-1). */
const globalServices = [
  'access-analyzer:*',
  'account:*',
  'aws-portal:*',
  'billing:*',
  'budgets:*',
  'ce:*',
  'cloudfront:*',
  'consolidatedbilling:*',
  'cur:*',
  'freetier:*',
  'health:*',
  'iam:*',
  'invoicing:*',
  'organizations:*',
  'payments:*',
  'pricing:*',
  'route53:*',
  'route53domains:*',
  's3:GetAccountPublicAccessBlock',
  's3:ListAllMyBuckets',
  'shield:*',
  'sts:*',
  'support:*',
  'tax:*',
  'trustedadvisor:*',
  'wafv2:*',
];

/** Service control policy for every member account. It never applies to the management account. */
export const guardrailPolicy = {
  Version: '2012-10-17',
  Statement: [
    {
      Sid: 'DenyOtherRegions',
      Effect: 'Deny',
      NotAction: globalServices,
      Resource: '*',
      Condition: { StringNotEquals: { 'aws:RequestedRegion': region } },
    },
    {
      Sid: 'DenyLeavingOrganization',
      Effect: 'Deny',
      Action: 'organizations:LeaveOrganization',
      Resource: '*',
    },
    {
      Sid: 'ProtectAuditing',
      Effect: 'Deny',
      Action: [
        'cloudtrail:DeleteTrail',
        'cloudtrail:PutEventSelectors',
        'cloudtrail:StopLogging',
        'cloudtrail:UpdateTrail',
        'guardduty:DeleteDetector',
        'guardduty:DisassociateFromAdministratorAccount',
        'guardduty:UpdateDetector',
      ],
      Resource: '*',
    },
  ],
};

export const s3PublicAccessPolicy = {
  s3_attributes: { public_access_block_configuration: { '@@assign': 'all' } },
};
