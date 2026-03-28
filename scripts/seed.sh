#!/bin/bash

# ═══════════════════════════════════════════════════════════════
# Film Kulture Seed Script
# Populates the database with test data
# ═══════════════════════════════════════════════════════════════

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "🌱 Seeding Film Kulture database..."
echo ""

cd "$PROJECT_DIR"

npx convex run seed:seedDatabase

echo ""
echo "✅ Database seeded successfully!"
