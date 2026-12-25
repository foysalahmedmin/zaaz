# Build from the repository root, where the lockfile is:
#   docker build -f apps/frontend/Dockerfile --build-arg NEXT_PUBLIC_API_URL=https://api.example.com .

# =========================
# Stage 1: Build
# =========================
FROM node:24-alpine AS builder

WORKDIR /app

# Next.js writes these into the pages, so they are needed for the build
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID

# No questions from pnpm, there is nobody to answer them
ENV CI=true
RUN npm install -g pnpm@10.33.2

# Install dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/frontend/package.json apps/frontend/
RUN pnpm install --frozen-lockfile --filter @zaaz/frontend

# Build the application
COPY apps/frontend apps/frontend
RUN pnpm build:frontend

# Start over with only the production dependencies
RUN rm -rf node_modules apps/frontend/node_modules apps/frontend/.next/cache && \
    pnpm install --frozen-lockfile --prod --ignore-scripts --filter @zaaz/frontend

# =========================
# Stage 2: Production
# =========================
FROM node:24-alpine AS production

ENV NODE_ENV=production

COPY --from=builder --chown=node:node /app /app
WORKDIR /app/apps/frontend
USER node

EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/ || exit 1

CMD ["node_modules/.bin/next", "start", "-p", "8080"]
