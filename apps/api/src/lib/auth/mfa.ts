/**
 * @file Two-step sign-in settings, kept by Cognito. Its hosted pages ask for codes but have no
 * screen for turning them on, so the app provides one. Every call needs an access token from a
 * fresh confirmation of the person's password (see routes/mfa.ts).
 */

import { authSettings } from "./settings";

const TIMEOUT_MS = 10_000;
const AUTHENTICATOR = "SOFTWARE_TOKEN_MFA";

/** The code from the authenticator app was wrong or too old. */
export class WrongCode extends Error {}
/** The confirmation has expired or was cancelled. */
export class ConfirmationExpired extends Error {}

/**
 * Calls Cognito's user API. These operations are authorized by the access token alone.
 *
 * @param operation - Operation name.
 * @param body - Its parameters.
 * @returns The response.
 * @throws WrongCode or ConfirmationExpired if the person can fix it; another error otherwise.
 */
async function call<T>(operation: string, body: Record<string, unknown>): Promise<T> {
  const region = authSettings().userPoolId.split("_")[0];
  const res = await fetch(`https://cognito-idp.${region}.amazonaws.com/`, {
    method: "POST",
    headers: {
      "content-type": "application/x-amz-json-1.1",
      "x-amz-target": `AWSCognitoIdentityProviderService.${operation}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const result = (await res.json().catch(() => ({}))) as T & { __type?: string };
  if (res.ok) return result;
  const type = result.__type?.split("#").pop() ?? "";
  if (["EnableSoftwareTokenMFAException", "CodeMismatchException"].includes(type)) throw new WrongCode(type);
  if (type === "NotAuthorizedException") throw new ConfirmationExpired(type);
  throw new Error(`Cognito ${operation} answered ${res.status} ${type}`.trim());
}

/**
 * Checks whether someone uses two-step sign-in.
 *
 * @param token - Their confirmed access token.
 * @returns Whether it's on.
 */
export async function mfaEnabled(token: string): Promise<boolean> {
  const user = await call<{ UserMFASettingList?: string[] }>("GetUser", { AccessToken: token });
  return user.UserMFASettingList?.includes(AUTHENTICATOR) ?? false;
}

/**
 * Creates a new key for an authenticator app. It does nothing until a code from it is confirmed.
 *
 * @param token - Their confirmed access token.
 * @param email - Shown in the authenticator app.
 * @returns The key, and the same key as a link for a QR code.
 */
export async function startMfa(token: string, email: string): Promise<{ secret: string; uri: string }> {
  const { SecretCode: secret } = await call<{ SecretCode: string }>("AssociateSoftwareToken", { AccessToken: token });
  return { secret, uri: `otpauth://totp/${encodeURIComponent(`Hamadryad:${email}`)}?secret=${secret}&issuer=Hamadryad` };
}

/**
 * Turns two-step sign-in on, once a code shows that the authenticator app is set up.
 *
 * @param token - Their confirmed access token.
 * @param code - Current code from the app.
 */
export async function enableMfa(token: string, code: string): Promise<void> {
  const { Status } = await call<{ Status?: string }>("VerifySoftwareToken", { AccessToken: token, UserCode: code });
  if (Status !== "SUCCESS") throw new WrongCode(Status);
  await setMfa(token, true);
}

/**
 * Turns two-step sign-in off.
 *
 * @param token - Their confirmed access token.
 */
export const disableMfa = (token: string): Promise<void> => setMfa(token, false);

/**
 * Sets whether sign-in asks for a code.
 *
 * @param token - Their confirmed access token.
 * @param enabled - Whether it should.
 */
async function setMfa(token: string, enabled: boolean): Promise<void> {
  await call("SetUserMFAPreference", {
    AccessToken: token,
    SoftwareTokenMfaSettings: { Enabled: enabled, PreferredMfa: enabled },
  });
}
