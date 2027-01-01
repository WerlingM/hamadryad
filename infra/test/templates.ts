/**
 * @file Shared test setup: builds the app once and loads stack templates from it.
 */

import { Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { buildApp } from '../lib/build-app';

export const app = buildApp();

/**
 * Loads a stack's synthesized template.
 *
 * @param id - Name of the stack within the app.
 * @returns The template, ready for assertions.
 */
export const template = (id: string) => Template.fromStack(app.node.findChild(id) as Stack);
