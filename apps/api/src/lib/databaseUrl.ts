/**
 * @file Builds the database connection string from separate settings. On AWS the password comes
 * from Secrets Manager on its own, so there is no ready-made DATABASE_URL.
 */

/**
 * Builds a connection string from DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD. It requires
 * TLS and a certificate that matches the host, unless DB_TLS is "false".
 *
 * @param env - Environment variables to read.
 * @returns The connection string, or undefined without DB_HOST, when DATABASE_URL applies instead.
 * @throws If DB_HOST is set but the user or password is missing.
 */
export function databaseUrl(env: NodeJS.ProcessEnv): string | undefined {
  if (!env.DB_HOST) return undefined;
  if (!env.DB_USER || !env.DB_PASSWORD) throw new Error("DB_USER and DB_PASSWORD must be set along with DB_HOST");
  const login = `${encodeURIComponent(env.DB_USER)}:${encodeURIComponent(env.DB_PASSWORD)}`;
  const address = `${env.DB_HOST}:${env.DB_PORT || "5432"}/${env.DB_NAME || "hamadryad"}`;
  // Without sslaccept=strict, Prisma encrypts but accepts any certificate.
  const tls = env.DB_TLS === "false" ? "sslmode=disable" : "sslmode=require&sslaccept=strict";
  return `postgresql://${login}@${address}?${tls}`;
}
