# Multi-stage build for production

# Stage 1: Build web
FROM node:20-alpine AS web-builder
WORKDIR /app
RUN npm install -g pnpm
COPY package.json pnpm-workspace.yaml ./
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm --filter web build

# Stage 2: Build api
FROM node:20-alpine AS api-builder
WORKDIR /app
RUN npm install -g pnpm
COPY package.json pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm --filter api build

# Stage 3: Production
FROM node:20-alpine AS production
WORKDIR /app

# Install production dependencies
RUN npm install -g pnpm prisma

# Copy API
COPY --from=api-builder /app/apps/api/dist ./dist
COPY --from=api-builder /app/apps/api/prisma ./prisma
COPY --from=api-builder /app/node_modules ./node_modules
COPY apps/api/package.json ./

# Copy web static files
COPY --from=web-builder /app/apps/web/dist ./public

# Environment
ENV NODE_ENV=production
ENV PORT=4000
ENV DATABASE_URL="file:./prod.db"

# Expose port
EXPOSE 4000

# Start command
CMD ["node", "dist/index.js"]
