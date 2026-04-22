#!/bin/bash
# =====================================================
#  API Health Monitor — Start Script (Mac / Linux)
# =====================================================

set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m';  RED='\033[0;31m'; NC='\033[0m'

echo ""
echo -e "${CYAN} ==========================================${NC}"
echo -e "${CYAN}      API Health Monitor — Mac/Linux      ${NC}"
echo -e "${CYAN} ==========================================${NC}"
echo ""

# Check Node
if ! command -v node &>/dev/null; then
  echo -e "${RED}❌  Node.js not found. Install from https://nodejs.org${NC}"
  exit 1
fi
echo -e "${GREEN}✅  Node.js $(node -v)${NC}"

# Install backend
echo -e "\n${CYAN}[1/3] Installing backend packages...${NC}"
echo -e "${YELLOW}      (First run downloads a MongoDB binary ~70MB)${NC}"
cd "$ROOT/backend" && npm install
echo -e "${GREEN}✅  Backend packages ready${NC}"

# Install frontend
echo -e "\n${CYAN}[2/3] Installing frontend packages...${NC}"
cd "$ROOT/frontend" && npm install
echo -e "${GREEN}✅  Frontend packages ready${NC}"

# Start backend
echo -e "\n${CYAN}[3/3] Starting servers...${NC}"
cd "$ROOT/backend"
npm run dev &
BACKEND_PID=$!
sleep 3

# Seed data
echo -e "\n${CYAN}Seeding demo data...${NC}"
node "$ROOT/backend/seed.js" || true

# Start frontend
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!
sleep 2

echo ""
echo -e "${GREEN} ==========================================${NC}"
echo -e "${GREEN}  Everything is running!${NC}"
echo -e "${GREEN} ==========================================${NC}"
echo ""
echo -e "  Dashboard: ${CYAN}http://localhost:5173${NC}"
echo -e "  Backend:   ${CYAN}http://localhost:5000${NC}"
echo ""
echo -e "  Demo login:"
echo -e "  Email:    demo@apimonitor.dev"
echo -e "  Password: demo1234"
echo ""
echo -e "${YELLOW}  Press Ctrl+C to stop both servers${NC}"
echo ""

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'; exit" INT TERM
wait
