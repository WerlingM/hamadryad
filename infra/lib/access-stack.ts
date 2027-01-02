/**
 * @file Deployment access for one account: GitHub's identity provider, the role GitHub Actions
 * assumes, and the policies from execution-policy.ts that limit what a deployment can do.
 */

import { CfnOutput, DefaultStackSynthesizer, Stack, StackProps } from 'aws-cdk-lib';
import {
  CfnOIDCProvider,
  ManagedPolicy,
  PolicyStatement,
  Role,
  WebIdentityPrincipal,
} from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import { EnvironmentName } from '../config/environments';
import { github, region } from '../config/settings';
import { deployRoleStatements } from './deploy-role-policy';
import {
  boundaryPolicyName,
  boundaryStatements,
  deployRoleName,
  executionPolicyName,
  executionStatements,
} from './execution-policy';

export interface AccessStackProps extends StackProps {
  environment: EnvironmentName;
  /** Account this one's images are copied from, if they aren't built for it. */
  imageSourceAccount?: string;
}

const issuer = 'token.actions.githubusercontent.com';

/**
 * Who can deploy to an account, and what a deployment can do. A person deploys this through
 * SSO before CDK is bootstrapped; the pipeline has no permission to change it.
 */
export class AccessStack extends Stack {
  /**
   * Creates the policies, GitHub's identity provider and the deploy role.
   *
   * @param scope - App or construct that contains the stack.
   * @param id - Name of the stack within the app.
   * @param props - Stack properties, and the environment whose GitHub jobs may deploy.
   */
  constructor(scope: Construct, id: string, props: AccessStackProps) {
    super(scope, id, props);

    new ManagedPolicy(this, 'Boundary', {
      managedPolicyName: boundaryPolicyName,
      statements: boundaryStatements(),
    });
    const executionPolicy = new ManagedPolicy(this, 'ExecutionPolicy', {
      managedPolicyName: executionPolicyName,
      statements: executionStatements(this.account),
    });

    const provider = new CfnOIDCProvider(this, 'GitHub', {
      url: `https://${issuer}`,
      clientIdList: ['sts.amazonaws.com'],
    });

    // The immutable subject format, which names the repository by ID as well as by name.
    const repository = `${github.owner}@${github.ownerId}/${github.repo}@${github.repoId}`;
    const deployRole = new Role(this, 'DeployRole', {
      roleName: deployRoleName,
      description: `GitHub Actions deployments from the ${props.environment} environment`,
      assumedBy: new WebIdentityPrincipal(provider.attrArn, {
        StringEquals: {
          [`${issuer}:aud`]: 'sts.amazonaws.com',
          [`${issuer}:sub`]: `repo:${repository}:environment:${props.environment}`,
        },
      }),
    });

    // CDK deploys by assuming the roles its bootstrap created.
    const qualifier = DefaultStackSynthesizer.DEFAULT_QUALIFIER;
    deployRole.addToPrincipalPolicy(
      new PolicyStatement({
        actions: ['sts:AssumeRole'],
        resources: ['deploy', 'file-publishing', 'lookup'].map(
          (role) =>
            `arn:aws:iam::${this.account}:role/cdk-${qualifier}-${role}-role-${this.account}-${region}`,
        ),
      }),
    );

    for (const statement of deployRoleStatements(this.account, region, props.imageSourceAccount)) {
      deployRole.addToPrincipalPolicy(statement);
    }

    new CfnOutput(this, 'DeployRoleArn', { value: deployRole.roleArn });
    new CfnOutput(this, 'ExecutionPolicyArn', { value: executionPolicy.managedPolicyArn });
  }
}
