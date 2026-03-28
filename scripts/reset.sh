#!/bin/bash

# ═══════════════════════════════════════════════════════════════
# Film Kulture Reset Script
# Clears all data and reseeds the database
# ═══════════════════════════════════════════════════════════════

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo -e "${YELLOW}⚠️  This will delete ALL data in your Film Kulture database!${NC}"
echo ""
read -p "Are you sure? (y/N) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    cd "$PROJECT_DIR"
    
    echo -e "${RED}🗑️  Clearing database...${NC}"
    npx convex run seed:clearDatabase
    
    echo ""
    echo -e "${GREEN}🌱 Reseeding database...${NC}"
    npx convex run seed:seedDatabase
    
    echo ""
    echo -e "${GREEN}✅ Database reset complete!${NC}"
else
    echo "Cancelled."
fi
