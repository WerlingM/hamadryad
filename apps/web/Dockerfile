# ── Stage 1: builder ──────────────────────────────────────────────────────────
FROM docker.io/library/node:24-alpine AS builder

# Uses the pnpm version named in package.json.
RUN corepack enable

WORKDIR /app

COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY pnpm-lock.yaml ./
COPY apps/web/package.json ./apps/web/

RUN pnpm install --frozen-lockfile --filter @hamadryad/web...

COPY apps/web ./apps/web

RUN pnpm --filter @hamadryad/web run build

# ── Stage 2: nginx runner ─────────────────────────────────────────────────────
FROM docker.io/library/nginx:1.31-alpine AS runner

RUN rm /etc/nginx/conf.d/default.conf

# A template: at startup the image substitutes ${NGINX_LOCAL_RESOLVERS} (the container's DNS
# servers, from /etc/resolv.conf) and writes /etc/nginx/conf.d/default.conf.
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY apps/web/nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
