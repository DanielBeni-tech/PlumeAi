# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_UPDATE_NOTIFIER=false

# Dépendances complètes (build + migrations)
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --maxsockets=4 --fetch-retries=5 --fetch-timeout=120000

# Build Next.js (sortie standalone)
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Image d'exécution : serveur standalone + fichiers statiques
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=builder /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
RUN mkdir -p /app/.data/photos && chown -R node:node /app/.data
USER node
EXPOSE 3000
CMD ["node", "server.js"]
