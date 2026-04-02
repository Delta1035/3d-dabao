#!/bin/bash
set -e

echo "🚀 Building AirCargo 3D Planner..."

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Build packages
echo "🔨 Building shared packages..."
pnpm --filter shared build

# Build web
echo "🌐 Building web app..."
pnpm --filter web build

# Build api
echo "⚙️ Building API..."
pnpm --filter api build

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
pnpm --filter api db:generate

echo "✅ Build complete!"
echo ""
echo "To start production:"
echo "  docker-compose -f docker-compose.prod.yml up -d"
