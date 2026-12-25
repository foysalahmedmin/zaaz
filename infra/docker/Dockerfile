# Build from the repository root, where the lockfile is:
#   docker build -f infra/docker/Dockerfile --target production .

# =========================
# Stage 1: Base
# =========================
FROM ubuntu:22.04 AS base

ENV DEBIAN_FRONTEND=noninteractive
# No questions from pnpm, there is nobody to answer them
ENV CI=true
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    gnupg \
    ca-certificates \
    build-essential \
    python3 \
    git \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js 24 LTS
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
    && apt-get install -y nodejs

# The version in package.json. Not with corepack, which keeps it for root only.
RUN npm install -g pnpm@10.33.2

# Add non-root user
RUN groupadd -r appuser && useradd -r -g appuser -s /bin/bash -d /app appuser

# =========================
# Stage 2: Development
# =========================
FROM base AS development

# Install dev tools
RUN apt-get update && apt-get install -y \
    vim \
    nano \
    htop \
    procps \
    net-tools \
    && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/

# Install all dependencies
RUN pnpm install --frozen-lockfile --filter @zaaz/backend

# Copy source code
COPY apps/backend apps/backend
RUN chown -R appuser:appuser apps/backend
WORKDIR /app/apps/backend

# Switch to app user
USER appuser

EXPOSE 5000 9229

# Start in development mode
CMD ["pnpm", "run", "start:dev"]

# =========================
# Stage 3: Production
# =========================
FROM base AS production

ENV HUSKY=0

# Copy package files and install all deps (needed for build)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/
RUN pnpm install --frozen-lockfile --filter @zaaz/backend

# Copy app files and build
COPY apps/backend apps/backend
RUN pnpm build:backend

# Start over with only the production dependencies
# Use --ignore-scripts to skip prepare script (husky) during production install
RUN rm -rf node_modules apps/backend/node_modules apps/backend/src && \
    pnpm install --frozen-lockfile --prod --ignore-scripts --filter @zaaz/backend && \
    pnpm store prune

ENV NODE_ENV=production
WORKDIR /app/apps/backend

# The app writes only here
RUN mkdir -p logs uploads && chown -R appuser:appuser logs uploads
USER appuser

EXPOSE 5000

# Health check for container
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

# Start in production mode
CMD ["pnpm", "start"]
