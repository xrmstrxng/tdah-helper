# Build context: repository root (see infra/docker-compose.yml).
FROM node:24-alpine AS base
RUN npm install --global pnpm@12.11.2
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/contracts/package.json packages/contracts/
COPY packages/core/package.json packages/core/

FROM base AS build
RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@echodump/api..."
COPY tsconfig.base.json ./
COPY packages/contracts packages/contracts
COPY packages/core packages/core
COPY apps/api apps/api
RUN pnpm --filter @echodump/contracts build \
  && pnpm --filter @echodump/core build \
  && pnpm --filter @echodump/api build

FROM base AS production-dependencies
RUN pnpm install --frozen-lockfile --ignore-scripts --prod --filter "@echodump/api..."

FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /repo
COPY --from=production-dependencies /repo/node_modules node_modules
COPY --from=build /repo/packages/contracts/package.json packages/contracts/package.json
COPY --from=build /repo/packages/contracts/dist packages/contracts/dist
COPY --from=build /repo/packages/core/package.json packages/core/package.json
COPY --from=build /repo/packages/core/dist packages/core/dist
COPY --from=build /repo/apps/api/package.json apps/api/package.json
COPY --from=build /repo/apps/api/dist apps/api/dist
COPY --from=build /repo/apps/api/drizzle apps/api/drizzle
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s \
  CMD wget --quiet --spider http://127.0.0.1:3000/health/live || exit 1
CMD ["node", "apps/api/dist/main.js"]
