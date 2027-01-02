/**
 * @file Storage for one environment: private S3 buckets for photos, the web build and logs, and
 * the registry for the API's container image.
 */

import { CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib';
import { Repository, TagMutability, TagStatus } from 'aws-cdk-lib/aws-ecr';
import { AccountPrincipal, PolicyStatement, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { BlockPublicAccess, Bucket, BucketEncryption, BucketProps } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { pullActions } from './deploy-role-policy';

export interface StorageStackProps extends StackProps {
  logRetentionDays: number;
  /** Another account that may copy images from this one's registry. */
  imageReaderAccount?: string;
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
  readonly photoBucket: Bucket;
  readonly webBucket: Bucket;
  readonly apiRepository: Repository;

  /**
   * Creates the buckets and the image registry.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, how long logs are kept, and who else may read images.
   */
  constructor(scope: Construct, id: string, props: StorageStackProps) {
    super(scope, id, props);

    this.logBucket = new Bucket(this, 'Logs', {
      ...privateBucket,
      lifecycleRules: [{ expiration: Duration.days(props.logRetentionDays) }],
    });

    // Versioning makes a deleted or overwritten photo recoverable for 30 days.
    this.photoBucket = new Bucket(this, 'Photos', {
      ...privateBucket,
      versioned: true,
      lifecycleRules: [
        {
          noncurrentVersionExpiration: Duration.days(30),
          abortIncompleteMultipartUploadAfter: Duration.days(7),
        },
      ],
    });

    this.webBucket = new Bucket(this, 'Web', privateBucket);

    // Both are limited to this account rather than one distribution, which a later stack creates.
    this.webBucket.addToResourcePolicy(
      new PolicyStatement({
        sid: 'ServeThroughCloudFront',
        principals: [new ServicePrincipal('cloudfront.amazonaws.com')],
        actions: ['s3:GetObject'],
        resources: [this.webBucket.arnForObjects('*')],
        conditions: { ArnLike: { 'aws:SourceArn': `arn:aws:cloudfront::${this.account}:distribution/*` } },
      }),
    );
    this.logBucket.addToResourcePolicy(
      new PolicyStatement({
        sid: 'CloudFrontLogs',
        principals: [new ServicePrincipal('delivery.logs.amazonaws.com')],
        actions: ['s3:PutObject'],
        resources: [this.logBucket.arnForObjects('cloudfront/*')],
        conditions: {
          StringEquals: { 'aws:SourceAccount': this.account },
          ArnLike: { 'aws:SourceArn': `arn:aws:logs:${this.region}:${this.account}:delivery-source:*` },
        },
      }),
    );

    // Tags are commit SHAs, so a tag must always mean the same image.
    this.apiRepository = new Repository(this, 'ApiImages', {
      repositoryName: 'hamadryad-api',
      imageTagMutability: TagMutability.IMMUTABLE,
      imageScanOnPush: true,
      lifecycleRules: [
        { rulePriority: 1, tagStatus: TagStatus.UNTAGGED, maxImageAge: Duration.days(7) },
        { rulePriority: 2, tagStatus: TagStatus.ANY, maxImageCount: 20 },
      ],
    });

    if (props.imageReaderAccount) {
      this.apiRepository.addToResourcePolicy(
        new PolicyStatement({
          sid: 'CopyImages',
          principals: [new AccountPrincipal(props.imageReaderAccount)],
          actions: pullActions,
        }),
      );
    }

    new CfnOutput(this, 'PhotoBucketName', { value: this.photoBucket.bucketName });
    new CfnOutput(this, 'WebBucketName', { value: this.webBucket.bucketName });
    new CfnOutput(this, 'ApiRepositoryUri', { value: this.apiRepository.repositoryUri });
  }
}
