/**
 * @file Checks the public side of each environment: the API can be reached only through CloudFront
 * and its firewall, secrets stay out of templates, and the app's tasks can do no more than they need.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { Match } from 'aws-cdk-lib/assertions';
import { jsonResponder, pageRouter } from '../lib/edge-functions';
import { template } from './templates';

/** Finds the statements of a stack's IAM policies. */
const statements = (id: string): { Action: string | string[]; Resource: unknown }[] =>
  Object.values(template(id).findResources('AWS::IAM::Policy')).flatMap((p) => p.Properties.PolicyDocument.Statement);

for (const environment of ['dev', 'prod']) {
  test(`${environment} load balancer is private and accepts only CloudFront, over HTTPS`, () => {
    const service = template(`${environment}-service`);
    service.hasResourceProperties('AWS::ElasticLoadBalancingV2::LoadBalancer', { Scheme: 'internal' });
    service.resourceCountIs('AWS::ElasticLoadBalancingV2::Listener', 1);
    service.hasResourceProperties('AWS::ElasticLoadBalancingV2::Listener', { Port: 443, Protocol: 'HTTPS' });
    service.resourceCountIs('AWS::EC2::SecurityGroup', 1);
    service.hasResourceProperties('AWS::EC2::SecurityGroup', { SecurityGroupIngress: Match.absent() });
    const rules = Object.values(service.findResources('AWS::EC2::SecurityGroupIngress')).map((r) => r.Properties);
    assert.equal(rules.length, 2);
    assert.ok(rules.every((rule) => !rule.CidrIp && (rule.SourcePrefixListId || rule.SourceSecurityGroupId)));
  });

  test(`${environment} API task has no public address, and its secrets come from Secrets Manager`, () => {
    const service = template(`${environment}-service`);
    service.hasResourceProperties('AWS::ECS::Service', {
      NetworkConfiguration: { AwsvpcConfiguration: Match.objectLike({ AssignPublicIp: 'DISABLED' }) },
    });
    const [task] = Object.values(service.findResources('AWS::ECS::TaskDefinition'));
    const [container] = task.Properties.ContainerDefinitions;
    const names = (list: { Name: string }[]) => list.map((item) => item.Name);
    assert.deepEqual(names(container.Secrets).sort(), ['COGNITO_CLIENT_SECRET', 'DB_PASSWORD', 'DB_USER', 'PHOTO_SIGNING_KEY']);
    assert.ok(names(container.Environment).every((name) => !/SECRET|PASSWORD|KEY/.test(name)));
  });

  test(`${environment} API uses the limited database login, never the main one`, () => {
    assert.doesNotMatch(JSON.stringify(template(`${environment}-service`).toJSON()), /MasterUserSecret/);
  });

  test(`${environment} tasks can't touch every resource of a kind`, () => {
    for (const { Action, Resource } of [...statements(`${environment}-service`), ...statements(`${environment}-tasks`)]) {
      if (Resource === '*') assert.equal(Action, 'ecr:GetAuthorizationToken');
    }
  });

  test(`${environment} site has the firewall, HTTPS and a security policy on every path`, () => {
    const edge = template(`${environment}-edge`);
    const [{ Properties }] = Object.values(edge.findResources('AWS::CloudFront::Distribution'));
    const config = Properties.DistributionConfig;
    assert.ok(config.WebACLId);
    for (const behavior of [config.DefaultCacheBehavior, ...config.CacheBehaviors]) {
      assert.equal(behavior.ViewerProtocolPolicy, 'redirect-to-https');
      assert.ok(behavior.ResponseHeadersPolicyId);
    }
    assert.deepEqual(
      config.CacheBehaviors.map((b: { PathPattern: string }) => b.PathPattern),
      ['/config.json', '/graphql', '/auth/*', '/upload', '/uploads/*', '/health'],
    );
  });

  test(`${environment} web files are readable only through CloudFront`, () => {
    template(`${environment}-storage`).hasResourceProperties('AWS::S3::BucketPolicy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Sid: 'ServeThroughCloudFront',
            Action: 's3:GetObject',
            Condition: { ArnLike: { 'aws:SourceArn': Match.anyValue() } },
          }),
        ]),
      },
    });
  });
}

test('page addresses get index.html, and files keep their own', () => {
  const route = (uri: string) => runInNewContext(`${pageRouter}; handler({ request: { uri: ${JSON.stringify(uri)} } }).uri`);
  for (const page of ['/', '/homes', '/homes/12-ab/beds/3', '/login']) assert.equal(route(page), '/index.html', page);
  for (const file of ['/assets/index-a1.js', '/logo.svg', '/assets/missing.js']) assert.equal(route(file), file);
});

test('the JSON responder returns the document unchanged', () => {
  const value = { a: 'quote " and \\ and `${x}`', b: ['©'] };
  assert.deepEqual(JSON.parse(runInNewContext(`${jsonResponder(value)}; handler().body`)), value);
});
