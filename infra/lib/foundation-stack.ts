/**
 * @file DNS, email and the HTTPS certificate for one environment: its public Route 53 zone,
 * delegation to child zones, and the SES identity with its DKIM, SPF and DMARC records.
 */

import { CfnOutput, Duration, Fn, Stack, StackProps } from 'aws-cdk-lib';
import { Certificate, CertificateValidation } from 'aws-cdk-lib/aws-certificatemanager';
import { NsRecord, PublicHostedZone, TxtRecord } from 'aws-cdk-lib/aws-route53';
import { EmailIdentity, Identity } from 'aws-cdk-lib/aws-ses';
import { Construct } from 'constructs';
import { EnvironmentConfig } from '../config/environments';

export interface FoundationStackProps extends StackProps {
  config: EnvironmentConfig;
}

/** An environment's DNS zone, and the SES identity that sends its email. */
export class FoundationStack extends Stack {
  readonly zone: PublicHostedZone;
  /** Covers the domain and its auth. address. AWS renews it. */
  readonly certificate: Certificate;

  /**
   * Creates the DNS zone, its delegations, the email identity and the certificate.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties and the environment's configuration.
   */
  constructor(scope: Construct, id: string, props: FoundationStackProps) {
    super(scope, id, props);
    const { domain, delegatedZones } = props.config;

    const zone = new PublicHostedZone(this, 'Zone', { zoneName: domain });
    this.zone = zone;

    for (const { name, nameServers } of delegatedZones) {
      if (nameServers.length === 0) continue;
      new NsRecord(this, `Delegate-${name}`, {
        zone,
        recordName: name,
        values: nameServers,
        ttl: Duration.hours(1),
      });
    }

    // Also creates the DKIM records, and the SPF and MX records on the MAIL FROM subdomain.
    new EmailIdentity(this, 'Email', {
      identity: Identity.publicHostedZone(zone),
      mailFromDomain: `mail.${domain}`,
    });
    new TxtRecord(this, 'Dmarc', {
      zone,
      recordName: '_dmarc',
      values: ['v=DMARC1; p=quarantine'],
    });

    this.certificate = new Certificate(this, 'Certificate', {
      domainName: domain,
      subjectAlternativeNames: [`auth.${domain}`],
      validation: CertificateValidation.fromDns(zone),
    });

    new CfnOutput(this, 'NameServers', { value: Fn.join(', ', zone.hostedZoneNameServers!) });
  }
}
