#!/usr/bin/env bash
# Build script untuk Vercel deployment
# Menjalankan Prisma generate sebelum Next.js build

set -e

echo "🔧 Generating Prisma Client..."
npx prisma generate

echo "🏗️  Building Next.js..."
next build

echo "✅ Build complete!"
