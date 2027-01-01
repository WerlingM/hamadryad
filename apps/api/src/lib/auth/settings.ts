/**
 * @file Settings for signing in through Cognito, read from the environment.
 */

export interface AuthSettings {
  userPoolId: string;
  clientId: string;
  clientSecret: string;
  /** Address of the hosted sign-in pages, without a trailing slash. */
  signInUrl: string;
  /** Address people use the app at. Sign-ins return here. */
  appOrigin: string;
}

const required = (env: NodeJS.ProcessEnv, name: string): string => {
  const value = env[name];
  if (!value) throw new Error(`${name} must be set; see .env.example`);
  return value;
};

/**
 * Reads the settings.
 *
 * @param env - Environment variables to read.
 * @returns The settings.
 * @throws If one is missing, or an address isn't a valid URL.
 */
export function readAuthSettings(env: NodeJS.ProcessEnv): AuthSettings {
  return {
    userPoolId: required(env, "COGNITO_USER_POOL_ID"),
    clientId: required(env, "COGNITO_CLIENT_ID"),
    clientSecret: required(env, "COGNITO_CLIENT_SECRET"),
    signInUrl: new URL(required(env, "COGNITO_SIGN_IN_URL")).origin,
    appOrigin: new URL(required(env, "APP_ORIGIN")).origin,
  };
}

let settings: AuthSettings | undefined;

/**
 * The app's sign-in settings, read on first use because Prisma loads .env only once its client exists.
 *
 * @returns The shared settings.
 */
export const authSettings = (): AuthSettings => (settings ??= readAuthSettings(process.env));
