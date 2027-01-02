# The API image. It also holds the commands run by hand against a deployment:
#   node dist/cli/migrate.js deploy | status     apply or check migrations
#   node dist/cli/appLogin.js                    create the app's limited database login
#   node seed/prisma/seed.js [--catalog-only]    load starting data

# ── Stage 1: builder ──────────────────────────────────────────────────────────
# scripts/deploy.sh replaces this with the ARM build of the same image.
ARG NODE_IMAGE=docker.io/library/node:24-alpine

FROM ${NODE_IMAGE} AS builder

# Prisma picks its query engine by OpenSSL version, so build where the runner will run.
RUN apk add --no-cache openssl
# Uses the pnpm version named in package.json.
RUN corepack enable

WORKDIR /app

COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY pnpm-lock.yaml ./
COPY apps/api/package.json ./apps/api/

RUN pnpm install --frozen-lockfile --filter @hamadryad/api...

COPY apps/api ./apps/api

RUN pnpm --filter @hamadryad/api exec prisma generate
RUN pnpm --filter @hamadryad/api run build
RUN pnpm --filter @hamadryad/api run build:seed
# pnpm only copies a package out of a workspace with this setting on.
RUN pnpm --config.inject-workspace-packages=true --filter @hamadryad/api deploy --prod /prod/api
# deploy installs fresh packages, so generate the Prisma client (and Pothos's datamodel)
# again inside them. Prisma finds the client package from the schema's folder.
RUN cp -r /app/apps/api/prisma /prod/api/prisma \
 && cd /prod/api && PATH="$PWD/node_modules/.bin:$PATH" prisma generate

# ── Stage 2: runner ───────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS runner

# Prisma's engines need OpenSSL, which the alpine image leaves out.
# The base image can be weeks behind on security fixes.
RUN apk upgrade --no-cache && apk add --no-cache openssl
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
# Owned by the app user so the uploads volume, created from it, is writable.
RUN mkdir /uploads && chown appuser:appgroup /uploads

WORKDIR /app

COPY --from=builder /prod/api/node_modules ./node_modules
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /prod/api/prisma ./prisma
# The compiled seed (node seed/prisma/seed.js) and the catalog it loads.
COPY --from=builder /app/apps/api/dist-seed ./seed
COPY --from=builder /app/apps/api/prisma/fixtures ./seed/prisma/fixtures

# Certificates that Amazon RDS databases in us-east-1 are signed with, so Prisma can verify them.
# Only OpenSSL users (Prisma) read SSL_CERT_FILE; Node has its own list for everything else.
ADD --chmod=644 https://truststore.pki.rds.amazonaws.com/us-east-1/us-east-1-bundle.pem /etc/ssl/rds.pem
ENV SSL_CERT_FILE=/etc/ssl/rds.pem

ENV NODE_ENV=production
ENV API_PORT=3001

USER appuser

EXPOSE 3001

CMD ["node", "dist/index.js"]
