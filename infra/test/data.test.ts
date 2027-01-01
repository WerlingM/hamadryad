/**
 * @file Checks that each environment's data stays private: how the database can be reached, how
 * it's protected and backed up, and that no bucket is public.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Match } from 'aws-cdk-lib/assertions';
import { template } from './templates';

for (const environment of ['dev', 'prod']) {
  test(`${environment} database is private, encrypted and requires TLS`, () => {
    const database = template(`${environment}-database`);
    database.hasResourceProperties('AWS::RDS::DBInstance', {
      PubliclyAccessible: false,
      StorageEncrypted: true,
      ManageMasterUserPassword: true,
      MasterUserPassword: Match.absent(),
    });
    database.hasResourceProperties('AWS::RDS::DBParameterGroup', {
      Parameters: { 'rds.force_ssl': '1' },
    });
  });

  test(`${environment} database accepts connections only from the API's security group`, () => {
    const database = template(`${environment}-database`);
    database.resourceCountIs('AWS::EC2::SecurityGroupIngress', 1);
    database.hasResourceProperties('AWS::EC2::SecurityGroupIngress', {
      FromPort: 5432,
      ToPort: 5432,
      SourceSecurityGroupId: Match.anyValue(),
      CidrIp: Match.absent(),
    });
    database.hasResourceProperties('AWS::EC2::SecurityGroup', {
      SecurityGroupIngress: Match.absent(),
    });
  });

  test(`${environment} isolated subnets have no route out`, () => {
    const routes = Object.keys(template(`${environment}-network`).findResources('AWS::EC2::Route'));
    assert.equal(routes.length, 4);
    assert.ok(routes.every((route) => !route.includes('isolated')));
  });

  test(`${environment} buckets block public access and plain HTTP`, () => {
    const storage = template(`${environment}-storage`);
    storage.resourceCountIs('AWS::S3::Bucket', 3);
    storage.allResourcesProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });
    storage.resourceCountIs('AWS::S3::BucketPolicy', 3);
    storage.allResourcesProperties('AWS::S3::BucketPolicy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Effect: 'Deny',
            Condition: { Bool: { 'aws:SecureTransport': 'false' } },
          }),
        ]),
      },
    });
  });
}

test('prod database is protected from deletion and keeps 30 days of backups', () => {
  template('prod-database').hasResource('AWS::RDS::DBInstance', {
    DeletionPolicy: 'Snapshot',
    Properties: { DeletionProtection: true, BackupRetentionPeriod: 30 },
  });
});
