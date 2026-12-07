# syntax=docker/dockerfile:1
# Frontend image. Build context: frontend/, plus the `nginx-config` context (infra/nginx, see compose.yml).
# Stage 1 builds the static SPA with Node; stage 2 serves it with nginx as a non-root user.

# ---- Build ----
FROM node:24-alpine AS build
WORKDIR /app
# pnpm version comes from "packageManager" in package.json.
RUN corepack enable

# Dependency manifests first, so `pnpm install` is cached when only code changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/root/.cache/pnpm pnpm install --frozen-lockfile

COPY . .
# Public origin for canonical URLs and link previews (e.g. https://wisesafety.pt). Empty = localhost.
ARG VITE_SITE_URL=""
ENV VITE_SITE_URL=$VITE_SITE_URL
RUN pnpm build

# ---- Runtime ----
# nginx-unprivileged runs as a non-root user and listens on 8080. Mainline (1.31) gets security fixes first.
FROM nginxinc/nginx-unprivileged:1.31-alpine
# Install OS security fixes released after the base image was built.
USER root
RUN apk upgrade --no-cache
USER 101
# Where nginx forwards /api. Templates in /etc/nginx/templates are filled from env vars at startup.
ENV API_UPSTREAM=http://backend:8080
# The storage origin that browsers may upload videos to and play them from (see the CSP in the
# nginx template). Empty = same origin only.
ENV STORAGE_ORIGIN=
# Makes the image's entrypoint export NGINX_LOCAL_RESOLVERS (the DNS servers from /etc/resolv.conf,
# Docker's embedded DNS in compose) for the template.
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY --from=nginx-config default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=nginx-config security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/build/client /usr/share/nginx/html
EXPOSE 8080
