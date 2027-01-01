/**
 * @file Checks tokens issued by Cognito: signature, issuer, client, purpose and expiry. The
 * signing keys are fetched from Cognito once and cached.
 */

import { CognitoJwtVerifier } from "aws-jwt-verify";
import { authSettings } from "./settings";

const createVerifiers = () => {
  const { userPoolId, clientId } = authSettings();
  return {
    access: CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "access" }),
    id: CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "id" }),
  };
};
let verifiers: ReturnType<typeof createVerifiers> | undefined;

/**
 * The verifiers for the configured user pool.
 *
 * @returns One for access tokens and one for identity tokens.
 */
export const tokenVerifiers = () => (verifiers ??= createVerifiers());

/** Who signed in, according to a verified identity token. */
export interface Identity {
  cognitoId: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
}

/**
 * Checks an access token.
 *
 * @param token - The token.
 * @returns The Cognito ID of the person it was issued to.
 * @throws If the token isn't valid.
 */
export async function verifyAccessToken(token: string): Promise<string> {
  return (await tokenVerifiers().access.verify(token)).sub;
}

/**
 * Checks the identity token from a new sign-in.
 *
 * @param token - The token.
 * @param nonce - Value sent with the sign-in request, which the token must repeat.
 * @returns Who signed in.
 * @throws If the token isn't valid or belongs to another sign-in.
 */
export async function verifyIdToken(token: string, nonce: string): Promise<Identity> {
  const claims = await tokenVerifiers().id.verify(token);
  if (claims.nonce !== nonce) throw new Error("The identity token belongs to another sign-in");
  if (typeof claims.email !== "string") throw new Error("The identity token has no email address");
  return {
    cognitoId: claims.sub,
    email: claims.email.toLowerCase(),
    emailVerified: claims.email_verified === true,
    name: typeof claims.name === "string" && claims.name.trim() ? claims.name.trim() : null,
  };
}
