#!/bin/bash

# ═══════════════════════════════════════════════════════════════
# Film Kulture Development Script
# Starts both Convex backend and Expo frontend
# ═══════════════════════════════════════════════════════════════

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo -e "${MAGENTA}"
echo "═══════════════════════════════════════════════════════════════"
echo "   🎬 FILM KULTURE - Development Server"
echo "   The Home of African Short-Form Cinema"
echo "═══════════════════════════════════════════════════════════════"
echo -e "${NC}"

cd "$PROJECT_DIR"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
fi

# Check for .env.local (Convex config)
if [ ! -f ".env.local" ] && [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  No Convex configuration found.${NC}"
    echo -e "${BLUE}Running 'npx convex dev' for first-time setup...${NC}"
    echo ""
    echo -e "${GREEN}This will:${NC}"
    echo "  1. Open browser for Convex login"
    echo "  2. Create your Film Kulture project"
    echo "  3. Deploy backend functions"
    echo ""
    npx convex dev
    exit 0
fi

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo -e "${YELLOW}🛑 Shutting down servers...${NC}"
    kill $(jobs -p) 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

echo -e "${GREEN}🚀 Starting Film Kulture...${NC}"
echo ""

# Start Convex in background
echo -e "${BLUE}📡 Starting Convex backend...${NC}"
npx convex dev &
CONVEX_PID=$!

# Wait for Convex to initialize
sleep 3

# Start Expo
echo ""
echo -e "${BLUE}📱 Starting Expo frontend...${NC}"
echo ""
npx expo start &
EXPO_PID=$!

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}   ✅ Film Kulture is running!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "   ${BLUE}Convex Dashboard:${NC} https://dashboard.convex.dev"
echo -e "   ${BLUE}Expo DevTools:${NC}    http://localhost:8081"
echo ""
echo -e "   Press ${YELLOW}w${NC} for web, ${YELLOW}i${NC} for iOS, ${YELLOW}a${NC} for Android"
echo ""
echo -e "   Press ${RED}Ctrl+C${NC} to stop all servers"
echo ""

# Wait for both processes
wait $CONVEX_PID $EXPO_PID
