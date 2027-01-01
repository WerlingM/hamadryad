/**
 * @file Storage for one environment: private S3 buckets for photos, the web build and logs, and
 * the registry for the API's container image.
 */

import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib';
import { Repository, TagMutability, TagStatus } from 'aws-cdk-lib/aws-ecr';
import { BlockPublicAccess, Bucket, BucketEncryption, BucketProps } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export interface StorageStackProps extends StackProps {
  logRetentionDays: number;
}

/** Settings every bucket shares. Buckets are kept if the stack is deleted, which is CDK's default. */
const privateBucket: BucketProps = {
  encryption: BucketEncryption.S3_MANAGED,
  blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
  enforceSSL: true,
};

/** Buckets and image registry. Costs almost nothing until it holds data. */
export class StorageStack extends Stack {
  /** Receives network, load balancer, CloudFront and firewall logs. */
  readonly logBucket: Bucket;

  /**
   * Creates the buckets and the image registry.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties and how long logs are kept.
   */
  constructor(scope: Construct, id: string, props: StorageStackProps) {
    super(scope, id, props);

    this.logBucket = new Bucket(this, 'Logs', {
      ...privateBucket,
      lifecycleRules: [{ expiration: Duration.days(props.logRetentionDays) }],
    });

    // Versioning makes a deleted or overwritten photo recoverable for 30 days.
    const photoBucket = new Bucket(this, 'Photos', {
      ...privateBucket,
      versioned: true,
      lifecycleRules: [
        {
          noncurrentVersionExpiration: Duration.days(30),
          abortIncompleteMultipartUploadAfter: Duration.days(7),
        },
      ],
    });

    const webBucket = new Bucket(this, 'Web', privateBucket);

    // Tags are commit SHAs, so a tag must always mean the same image.
    const apiRepository = new Repository(this, 'ApiImages', {
      repositoryName: 'hamadryad-api',
      imageTagMutability: TagMutability.IMMUTABLE,
      imageScanOnPush: true,
      lifecycleRules: [
        { rulePriority: 1, tagStatus: TagStatus.UNTAGGED, maxImageAge: Duration.days(7) },
        { rulePriority: 2, tagStatus: TagStatus.ANY, maxImageCount: 20 },
      ],
    });

    new CfnOutput(this, 'PhotoBucketName', { value: photoBucket.bucketName });
    new CfnOutput(this, 'WebBucketName', { value: webBucket.bucketName });
    new CfnOutput(this, 'ApiRepositoryUri', { value: apiRepository.repositoryUri });
  }
}
