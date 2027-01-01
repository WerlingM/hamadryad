/**
 * @file Organization-wide controls, deployed to the management account: the CloudTrail audit log
 * with its locked bucket, and the policies from organization-policies.ts.
 */

import { Duration, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { Trail } from 'aws-cdk-lib/aws-cloudtrail';
import { CfnPolicy } from 'aws-cdk-lib/aws-organizations';
import { BlockPublicAccess, Bucket, BucketEncryption, ObjectLockRetention } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { guardrailPolicy, s3PublicAccessPolicy } from './organization-policies';

export interface OrganizationStackProps extends StackProps {
  organizationId: string;
  organizationRootId: string;
  /** Accounts where public S3 access is blocked. */
  privateS3Accounts: string[];
}

/** Organization-wide audit log and policies. Deployed to the management account. */
export class OrganizationStack extends Stack {
  /**
   * Creates the audit log and attaches the organization policies.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, organization IDs and the accounts to keep private in S3.
   */
  constructor(scope: Construct, id: string, props: OrganizationStackProps) {
    super(scope, id, props);

    const auditBucket = new Bucket(this, 'AuditLogs', {
      encryption: BucketEncryption.S3_MANAGED,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: true,
      objectLockDefaultRetention: ObjectLockRetention.governance(Duration.days(365)),
      lifecycleRules: [
        { expiration: Duration.days(400), noncurrentVersionExpiration: Duration.days(1) },
      ],
      removalPolicy: RemovalPolicy.RETAIN,
    });

    new Trail(this, 'OrganizationTrail', {
      trailName: 'hamadryad-organization',
      bucket: auditBucket,
      isOrganizationTrail: true,
      orgId: props.organizationId,
      isMultiRegionTrail: true,
      includeGlobalServiceEvents: true,
      enableFileValidation: true,
    });

    new CfnPolicy(this, 'Guardrails', {
      name: 'hamadryad-guardrails',
      description: 'Limits regions, and stops accounts leaving or turning off auditing',
      type: 'SERVICE_CONTROL_POLICY',
      content: guardrailPolicy,
      targetIds: [props.organizationRootId],
    });

    new CfnPolicy(this, 'S3PublicAccess', {
      name: 'hamadryad-s3-block-public-access',
      description: 'Blocks public access to S3 in the dev and prod accounts',
      type: 'S3_POLICY',
      content: s3PublicAccessPolicy,
      targetIds: props.privateS3Accounts,
    });
  }
}
