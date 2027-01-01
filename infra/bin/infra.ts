/**
 * @file CDK entry point, run by the `cdk` command through cdk.json. It only builds the app;
 * the stacks are assembled in lib/build-app.ts.
 */

import { buildApp } from '../lib/build-app';

buildApp();
