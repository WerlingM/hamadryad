/**
 * @file The public side of an environment: CloudFront with its firewall and security headers in
 * front of the web app and the API, the DNS records, and the sign-in pages' own address.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Annotations, ArnFormat, CfnOutput, Duration, Stack, StackProps } from 'aws-cdk-lib';
import { ICertificate } from 'aws-cdk-lib/aws-certificatemanager';
import {
  AllowedMethods,
  BehaviorOptions,
  CachePolicy,
  Distribution,
  Function as EdgeFunction,
  FunctionCode,
  FunctionEventType,
  FunctionRuntime,
  HeadersFrameOption,
  HeadersReferrerPolicy,
  HttpVersion,
  OriginProtocolPolicy,
  OriginRequestPolicy,
  PriceClass,
  ResponseHeadersPolicy,
  SecurityPolicyProtocol,
  ViewerProtocolPolicy,
} from 'aws-cdk-lib/aws-cloudfront';
import { S3BucketOrigin, VpcOrigin } from 'aws-cdk-lib/aws-cloudfront-origins';
import { CfnUserPoolDomain } from 'aws-cdk-lib/aws-cognito';
import { IApplicationLoadBalancer } from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import { CfnDelivery, CfnDeliveryDestination, CfnDeliverySource } from 'aws-cdk-lib/aws-logs';
import { AaaaRecord, ARecord, IHostedZone, RecordTarget } from 'aws-cdk-lib/aws-route53';
import { CloudFrontTarget } from 'aws-cdk-lib/aws-route53-targets';
import { Bucket, IBucket } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { buildCsp } from '../../apps/web/config/csp';
import { parseRuntimeConfig, RuntimeConfig } from '../../apps/web/config/runtimeConfig';
import { jsonResponder, pageRouter } from './edge-functions';
import { createFirewall } from './firewall';

/** Paths the API answers. Everything else is the web app. */
const apiPaths = ['/graphql', '/auth/*', '/upload', '/uploads/*', '/health'];

export interface EdgeStackProps extends StackProps {
  domain: string;
  zone: IHostedZone;
  /** Covers the domain and its auth. address. */
  certificate: ICertificate;
  webBucket: IBucket;
  logBucket: IBucket;
  loadBalancer: IApplicationLoadBalancer;
  userPoolId: string;
  /** The web app's settings, if they differ from local development's. */
  webConfig?: RuntimeConfig;
  logRetentionDays: number;
}

/**
 * Reads the settings local development uses.
 *
 * @returns The web app's default settings.
 */
const defaultWebConfig = (): RuntimeConfig =>
  parseRuntimeConfig(JSON.parse(readFileSync(join(__dirname, '../../apps/web/public/config.json'), 'utf8')));

/** Everything a browser talks to. */
export class EdgeStack extends Stack {
  readonly distribution: Distribution;

  /**
   * Creates the distribution, firewall, DNS records and sign-in address.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, the domain, and what CloudFront sits in front of.
   */
  constructor(scope: Construct, id: string, props: EdgeStackProps) {
    super(scope, id, props);
    const { domain, zone, certificate } = props;
    const webConfig = props.webConfig ?? defaultWebConfig();

    const responseHeadersPolicy = new ResponseHeadersPolicy(this, 'Headers', {
      securityHeadersBehavior: {
        contentSecurityPolicy: { contentSecurityPolicy: buildCsp(webConfig), override: true },
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: HeadersFrameOption.DENY, override: true },
        referrerPolicy: { referrerPolicy: HeadersReferrerPolicy.SAME_ORIGIN, override: true },
        strictTransportSecurity: { accessControlMaxAge: Duration.days(365), includeSubdomains: true, override: true },
      },
    });
    const shared = { viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS, responseHeadersPolicy };
    const onRequest = (name: string, source: string) => [
      {
        eventType: FunctionEventType.VIEWER_REQUEST,
        function: new EdgeFunction(this, name, {
          code: FunctionCode.fromInline(source),
          runtime: FunctionRuntime.JS_2_0,
        }),
      },
    ];

    // Imported, because CDK would otherwise write a bucket policy in the storage stack that refers
    // back to this one. The storage stack grants CloudFront access itself.
    const web = S3BucketOrigin.withOriginAccessControl(
      Bucket.fromBucketAttributes(this, 'WebBucket', {
        bucketArn: props.webBucket.bucketArn,
        bucketRegionalDomainName: props.webBucket.bucketRegionalDomainName,
      }),
    );
    const api: BehaviorOptions = {
      ...shared,
      // Encrypted all the way: the certificate matches because the visitor's Host header is passed on.
      origin: VpcOrigin.withApplicationLoadBalancer(props.loadBalancer, {
        protocolPolicy: OriginProtocolPolicy.HTTPS_ONLY,
      }),
      allowedMethods: AllowedMethods.ALLOW_ALL,
      cachePolicy: CachePolicy.CACHING_DISABLED,
      originRequestPolicy: OriginRequestPolicy.ALL_VIEWER,
    };

    const distribution = new Distribution(this, 'Distribution', {
      comment: domain,
      domainNames: [domain],
      certificate,
      minimumProtocolVersion: SecurityPolicyProtocol.TLS_V1_2_2021,
      httpVersion: HttpVersion.HTTP2_AND_3,
      // North America and Europe.
      priceClass: PriceClass.PRICE_CLASS_100,
      webAclId: createFirewall(this, props.logRetentionDays).attrArn,
      defaultBehavior: { ...shared, origin: web, functionAssociations: onRequest('PageRouter', pageRouter) },
      additionalBehaviors: {
        '/config.json': {
          ...shared,
          origin: web,
          cachePolicy: CachePolicy.CACHING_DISABLED,
          functionAssociations: onRequest('WebConfig', jsonResponder(webConfig)),
        },
        ...Object.fromEntries(apiPaths.map((path) => [path, api])),
      },
    });
    this.logRequests(distribution, props.logBucket);
    Annotations.of(distribution).acknowledgeWarning(
      '@aws-cdk/aws-cloudfront-origins:updateImportedBucketPolicyOac',
      'The storage stack grants CloudFront access',
    );

    const target = RecordTarget.fromAlias(new CloudFrontTarget(distribution));
    const address = new ARecord(this, 'Address', { zone, target });
    new AaaaRecord(this, 'AddressV6', { zone, target });

    // Added alongside the amazoncognito.com address, which local development uses.
    const signIn = new CfnUserPoolDomain(this, 'SignIn', {
      userPoolId: props.userPoolId,
      domain: `auth.${domain}`,
      managedLoginVersion: 2,
      customDomainConfig: { certificateArn: certificate.certificateArn },
    });
    // Cognito requires the parent domain to have an address first.
    signIn.node.addDependency(address);
    new ARecord(this, 'SignInAddress', {
      zone,
      recordName: 'auth',
      target: RecordTarget.fromAlias({
        bind: () => ({
          dnsName: signIn.attrCloudFrontDistribution,
          hostedZoneId: CloudFrontTarget.getHostedZoneId(this),
        }),
      }),
    });

    this.distribution = distribution;

    new CfnOutput(this, 'Url', { value: `https://${domain}` });
    new CfnOutput(this, 'DistributionId', { value: distribution.distributionId });
  }

  /**
   * Logs requests to the log bucket. Query strings and cookies are left out, because they can hold
   * sign-in codes, photo signatures and sessions.
   *
   * @param distribution - Distribution to log.
   * @param bucket - Where the logs go.
   */
  private logRequests(distribution: Distribution, bucket: IBucket): void {
    const source = new CfnDeliverySource(this, 'LogSource', {
      name: 'hamadryad-cloudfront',
      logType: 'ACCESS_LOGS',
      resourceArn: this.formatArn({
        service: 'cloudfront',
        region: '',
        resource: 'distribution',
        resourceName: distribution.distributionId,
        arnFormat: ArnFormat.SLASH_RESOURCE_NAME,
      }),
    });
    const destination = new CfnDeliveryDestination(this, 'LogDestination', {
      name: 'hamadryad-cloudfront',
      destinationResourceArn: `${bucket.bucketArn}/cloudfront`,
      outputFormat: 'json',
    });
    const delivery = new CfnDelivery(this, 'LogDelivery', {
      deliverySourceName: source.name,
      deliveryDestinationArn: destination.attrArn,
      recordFields: [
        'date',
        'time',
        'x-edge-location',
        'c-ip',
        'cs-method',
        'cs-uri-stem',
        'sc-status',
        'sc-bytes',
        'time-taken',
        'x-edge-result-type',
        'x-edge-request-id',
        'cs(User-Agent)',
      ],
    });
    delivery.addResourceDependency(source);
  }
}
