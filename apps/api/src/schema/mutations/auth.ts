import { GraphQLError } from "graphql";
import { z } from "zod";
import { builder } from "../builder";
import { AuthPayloadRef } from "../types/auth";
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  signRefreshToken,
  setRefreshCookie,
} from "../../lib/auth";
import { parseInput } from "../../lib/validation";
import { createRateLimiter, rateLimited } from "../../lib/rateLimit";

const MINUTE = 60_000;
// Any sign-in attempt from one address, and failed attempts against one account.
const loginsByIp = createRateLimiter({ limit: 30, windowMs: 15 * MINUTE });
const failuresByEmail = createRateLimiter({ limit: 10, windowMs: 15 * MINUTE });
const registrationsByIp = createRateLimiter({ limit: 10, windowMs: 60 * MINUTE });

const LoginInput = builder.inputType("LoginInput", {
  fields: (t) => ({
    email: t.string({ required: true }),
    password: t.string({ required: true }),
  }),
});

const RegisterInput = builder.inputType("RegisterInput", {
  fields: (t) => ({
    email: t.string({ required: true }),
    password: t.string({ required: true }),
    displayName: t.string({ required: true }),
  }),
});

// bcrypt reads only the first 72 bytes of a password; the cap just bounds the work.
const email = z.string().trim().toLowerCase().email("must be an email address").max(254);
const loginSchema = z.object({ email, password: z.string().min(1, "is required").max(200) });

const registerSchema = z.object({
  email,
  password: z.string().min(8, "must be at least 8 characters").max(200),
  displayName: z.string().trim().min(1, "is required").max(100),
});

builder.mutationField("login", (t) =>
  t.field({
    type: AuthPayloadRef,
    args: {
      input: t.arg({ type: LoginInput, required: true }),
    },
    resolve: async (_root, { input }, ctx) => {
      const wait = loginsByIp.hit(ctx.req.ip ?? "unknown");
      if (wait) throw rateLimited(wait, "sign-in attempts");
      const data = parseInput(loginSchema, input);
      const locked = failuresByEmail.blocked(data.email);
      if (locked) throw rateLimited(locked, "failed sign-ins for this account");

      const user = await ctx.prisma.user.findFirst({
        where: { email: { equals: data.email, mode: "insensitive" } },
      });

      // Use a dummy hash when user not found to prevent email enumeration via timing.
      const passwordHash =
        user?.passwordHash ?? "$2a$12$invalidhashpadding.............";
      const valid = await verifyPassword(data.password, passwordHash);

      if (!user || !valid) {
        failuresByEmail.hit(data.email);
        throw new GraphQLError("Invalid email or password", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }

      failuresByEmail.reset(data.email);
      const accessToken = signAccessToken({ sub: user.id, email: user.email });
      const refreshToken = signRefreshToken(user.id);

      setRefreshCookie(ctx.res, refreshToken);

      return { token: accessToken, user };
    },
  })
);

builder.mutationField("register", (t) =>
  t.field({
    type: AuthPayloadRef,
    args: {
      input: t.arg({ type: RegisterInput, required: true }),
    },
    resolve: async (_root, { input }, ctx) => {
      if (process.env.ALLOW_REGISTRATION !== "true") {
        throw new GraphQLError("Registration is not enabled", {
          extensions: { code: "FORBIDDEN" },
        });
      }

      const wait = registrationsByIp.hit(ctx.req.ip ?? "unknown");
      if (wait) throw rateLimited(wait, "sign-ups");
      const data = parseInput(registerSchema, input);

      const existing = await ctx.prisma.user.findFirst({
        where: { email: { equals: data.email, mode: "insensitive" } },
        select: { id: true },
      });

      if (existing) {
        throw new GraphQLError("An account with that email already exists", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const hash = await hashPassword(data.password);

      const user = await ctx.prisma.user.create({
        data: {
          email: data.email,
          displayName: data.displayName,
          passwordHash: hash,
        },
      });

      const accessToken = signAccessToken({ sub: user.id, email: user.email });
      const refreshToken = signRefreshToken(user.id);

      setRefreshCookie(ctx.res, refreshToken);

      return { token: accessToken, user };
    },
  })
);
