FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM dependencies AS source
COPY . .

FROM source AS db-init
RUN install -d -o node -g node /app/uploads
USER node
CMD ["sh", "-ec", "test -n \"$BETTER_AUTH_SECRET\" && node node_modules/drizzle-kit/bin.cjs migrate && node --import tsx scripts/seed.ts"]

FROM source AS build
ENV NEXT_TELEMETRY_DISABLED=1
# Next.js imports route modules at build time. The real credentials are supplied at runtime.
RUN DATABASE_URL=postgresql://build@127.0.0.1:5432/build \
    BETTER_AUTH_URL=http://localhost:3000 \
    BETTER_AUTH_SECRET=build-time-placeholder-never-used-at-runtime \
    pnpm build

FROM node:24-bookworm-slim AS app
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
RUN install -d -o node -g node /app/uploads
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
