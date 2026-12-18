# Stage 1: Build client and admin Vite bundles (with PWA service worker precache)
FROM node:22-alpine AS frontend-builder

WORKDIR /app

COPY scripts/vite-pwa-plugin.mjs ./scripts/vite-pwa-plugin.mjs

COPY client/package.json client/package-lock.json ./client/
RUN npm ci --prefix client

COPY admin/package.json admin/package-lock.json ./admin/
RUN npm ci --prefix admin

COPY client ./client
COPY admin ./admin

RUN npm run build --prefix client && npm run build --prefix admin

# Stage 2: Install production-only backend dependencies
FROM node:22-alpine AS server-deps

WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

# Stage 3: Minimal production runtime
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY --chown=node:node server/package.json server/package-lock.json ./server/
COPY --from=server-deps --chown=node:node /app/server/node_modules ./server/node_modules
COPY --chown=node:node server/index.js server/db.js server/partnersService.js ./server/
COPY --chown=node:node server/data ./server/data
COPY --from=frontend-builder --chown=node:node /app/client/dist ./client/dist
COPY --from=frontend-builder --chown=node:node /app/admin/dist ./admin/dist

RUN mkdir -p /app/server/data /app/server/uploads && chown -R node:node /app

USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/index.js"]
