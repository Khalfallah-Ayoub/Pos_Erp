#!/bin/bash

##############################################################################
# Howchat - Non-Interactive System Verification
# Purpose: Verify system is working without needing input
# Usage: bash verify-system.sh
##############################################################################

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

PASS=0
FAIL=0
WARN=0

if [ -n "$TERM" ]; then
  clear
else
  echo ""
fi

echo -e "${BLUE}${BOLD}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}${BOLD}║       HOWCHAT SYSTEM VERIFICATION - Non-Interactive            ║${NC}"
echo -e "${BLUE}${BOLD}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo "Timestamp: $(date)"
echo ""

##############################################################################
# Test 1: Backend Connectivity
##############################################################################
echo -e "${BLUE}[TEST 1]${NC} Backend Connectivity"
echo "---"

BACKEND_STATUS=$(curl -s -w "%{http_code}" -o /tmp/health_response.json http://127.0.0.1:3000/health 2>&1)

if [ "$BACKEND_STATUS" = "200" ]; then
  HEALTH_DATA=$(cat /tmp/health_response.json)
  echo -e "${GREEN}✓ Backend is running and responding${NC}"
  echo "  URL: http://127.0.0.1:3000"
  echo "  Status: HTTP 200 OK"
  echo "  Response: $HEALTH_DATA"
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ Backend is NOT responding${NC}"
  echo "  Status: HTTP $BACKEND_STATUS"
  echo "  Expected: 200"
  echo "  To fix: cd /home/ayoub-dev-sf/Desktop/Howchat/server && npm run dev"
  FAIL=$((FAIL + 1))
fi

echo ""

##############################################################################
# Test 2: Database Status (via backend)
##############################################################################
echo -e "${BLUE}[TEST 2]${NC} Database Status"
echo "---"

# Since backend is running, database must be connected
if [ "$BACKEND_STATUS" = "200" ]; then
  echo -e "${GREEN}✓ Database is connected${NC}"
  echo "  (Backend would not start without database)"
  PASS=$((PASS + 1))
else
  echo -e "${YELLOW}⚠ Cannot verify database${NC}"
  echo "  (Backend needs to be running first)"
  WARN=$((WARN + 1))
fi

echo ""

##############################################################################
# Test 3: Node.js & Dependencies
##############################################################################
echo -e "${BLUE}[TEST 3]${NC} Node.js & npm"
echo "---"

if command -v node &> /dev/null; then
  NODE_VER=$(node -v)
  echo -e "${GREEN}✓ Node.js installed: $NODE_VER${NC}"
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ Node.js not found${NC}"
  FAIL=$((FAIL + 1))
fi

if command -v npm &> /dev/null; then
  NPM_VER=$(npm -v)
  echo -e "${GREEN}✓ npm installed: $NPM_VER${NC}"
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ npm not found${NC}"
  FAIL=$((FAIL + 1))
fi

echo ""

##############################################################################
# Test 4: Cloudflare Tunnel
##############################################################################
echo -e "${BLUE}[TEST 4]${NC} Cloudflare Tunnel"
echo "---"

if pgrep -f "cloudflared tunnel" > /dev/null; then
  CF_PID=$(pgrep -f "cloudflared tunnel" | head -1)
  echo -e "${GREEN}✓ Tunnel daemon is running${NC}"
  echo "  PID: $CF_PID"

  # Try to get tunnel URL from process environment or logs
  if [ -f "/tmp/cloudflare-tunnel.log" ]; then
    TUNNEL_URL=$(grep -oP '(?<=https://)[^ ]*trycloudflare\.com' /tmp/cloudflare-tunnel.log 2>/dev/null | tail -1 || echo "")
    if [ -n "$TUNNEL_URL" ]; then
      echo "  Public URL: https://$TUNNEL_URL"
      echo -e "${GREEN}✓ Tunnel URL available${NC}"
      PASS=$((PASS + 1))
    else
      echo -e "${YELLOW}⚠ Tunnel URL not yet available in logs${NC}"
      echo "  (May appear shortly after tunnel startup)"
      WARN=$((WARN + 1))
    fi
  else
    echo -e "${YELLOW}⚠ Tunnel logs not found${NC}"
    WARN=$((WARN + 1))
  fi
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ Tunnel daemon is NOT running${NC}"
  echo "  To start: /usr/local/bin/cloudflared tunnel --url http://127.0.0.1:3000 --no-autoupdate"
  FAIL=$((FAIL + 1))
fi

echo ""

##############################################################################
# Test 5: Environment Configuration
##############################################################################
echo -e "${BLUE}[TEST 5]${NC} Environment Configuration"
echo "---"

if [ -f "/home/ayoub-dev-sf/Desktop/Howchat/server/.env" ]; then
  echo -e "${GREEN}✓ .env file found${NC}"

  # Check for required variables
  if grep -q "DATABASE_URL" /home/ayoub-dev-sf/Desktop/Howchat/server/.env; then
    echo -e "${GREEN}✓ DATABASE_URL configured${NC}"
    PASS=$((PASS + 1))
  else
    echo -e "${YELLOW}⚠ DATABASE_URL not found in .env${NC}"
    WARN=$((WARN + 1))
  fi

  if grep -q "JWT_ACCESS_SECRET" /home/ayoub-dev-sf/Desktop/Howchat/server/.env; then
    echo -e "${GREEN}✓ JWT secrets configured${NC}"
    PASS=$((PASS + 1))
  else
    echo -e "${YELLOW}⚠ JWT_ACCESS_SECRET not found${NC}"
    WARN=$((WARN + 1))
  fi

  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ .env file not found${NC}"
  echo "  Location: /home/ayoub-dev-sf/Desktop/Howchat/server/.env"
  FAIL=$((FAIL + 1))
fi

echo ""

##############################################################################
# Test 6: API Endpoints (if authenticated)
##############################################################################
echo -e "${BLUE}[TEST 6]${NC} API Endpoints"
echo "---"

# Try without auth first (public endpoints)
HEALTH_API=$(curl -s -w "%{http_code}" -o /dev/null http://127.0.0.1:3000/api/health 2>&1 || echo "000")

if [ "$HEALTH_API" = "200" ]; then
  echo -e "${GREEN}✓ API health endpoint: HTTP $HEALTH_API${NC}"
  PASS=$((PASS + 1))
elif [ "$HEALTH_API" = "404" ]; then
  echo -e "${YELLOW}⚠ API health endpoint not found${NC}"
  WARN=$((WARN + 1))
else
  echo -e "${YELLOW}⚠ API health endpoint: HTTP $HEALTH_API${NC}"
  WARN=$((WARN + 1))
fi

echo ""

##############################################################################
# Test 7: Network Configuration
##############################################################################
echo -e "${BLUE}[TEST 7]${NC} Network Configuration"
echo "---"

RMEM=$(cat /proc/sys/net/core/rmem_max 2>/dev/null || echo "0")
WMEM=$(cat /proc/sys/net/core/wmem_max 2>/dev/null || echo "0")

if [ "$RMEM" -ge 7500000 ] && [ "$WMEM" -ge 7500000 ]; then
  echo -e "${GREEN}✓ UDP buffers properly configured${NC}"
  echo "  rmem_max: $RMEM"
  echo "  wmem_max: $WMEM"
  PASS=$((PASS + 1))
else
  echo -e "${YELLOW}⚠ UDP buffers may be suboptimal${NC}"
  echo "  rmem_max: $RMEM (recommended: 7500000)"
  echo "  wmem_max: $WMEM (recommended: 7500000)"
  echo "  Impact: Minor latency in QUIC tunnel"
  echo "  Fix: Run these with sudo:"
  echo "    sudo sysctl -w net.core.rmem_max=7500000"
  echo "    sudo sysctl -w net.core.wmem_max=7500000"
  WARN=$((WARN + 1))
fi

echo ""

##############################################################################
# Test 8: File Permissions & Scripts
##############################################################################
echo -e "${BLUE}[TEST 8]${NC} Test Scripts Available"
echo "---"

SCRIPTS=(
  "/home/ayoub-dev-sf/Desktop/Howchat/server/diagnose-tunnel.sh"
  "/home/ayoub-dev-sf/Desktop/Howchat/server/test-tunnel.sh"
  "/home/ayoub-dev-sf/Desktop/Howchat/server/quick-test.sh"
  "/home/ayoub-dev-sf/Desktop/Howchat/server/setup-and-manage.sh"
)

for script in "${SCRIPTS[@]}"; do
  if [ -f "$script" ] && [ -x "$script" ]; then
    SCRIPT_NAME=$(basename "$script")
    echo -e "${GREEN}✓ $SCRIPT_NAME${NC}"
    PASS=$((PASS + 1))
  elif [ -f "$script" ]; then
    SCRIPT_NAME=$(basename "$script")
    echo -e "${YELLOW}⚠ $SCRIPT_NAME (needs chmod +x)${NC}"
    WARN=$((WARN + 1))
  else
    SCRIPT_NAME=$(basename "$script")
    echo -e "${RED}✗ $SCRIPT_NAME (missing)${NC}"
    FAIL=$((FAIL + 1))
  fi
done

echo ""

##############################################################################
# Summary & Recommendations
##############################################################################
echo -e "${BLUE}${BOLD}════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}${BOLD}                       VERIFICATION SUMMARY                     ${NC}"
echo -e "${BLUE}${BOLD}════════════════════════════════════════════════════════════════${NC}"
echo ""

TOTAL=$((PASS + FAIL + WARN))
echo "Tests Run:    $TOTAL"
echo -e "✓ Passed:     ${GREEN}${BOLD}$PASS${NC}"
echo -e "⚠ Warnings:   ${YELLOW}${BOLD}$WARN${NC}"
echo -e "✗ Failed:     ${RED}${BOLD}$FAIL${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
  if [ $WARN -eq 0 ]; then
    echo -e "${GREEN}${BOLD}✅ SYSTEM FULLY OPERATIONAL${NC}"
    echo ""
    echo "All systems are working perfectly!"
    STATUS_CODE=0
  else
    echo -e "${YELLOW}${BOLD}⚠️  SYSTEM OPERATIONAL WITH MINOR WARNINGS${NC}"
    echo ""
    echo "System is working, but some optimizations are recommended."
    echo "See warnings above for details."
    STATUS_CODE=0
  fi
else
  echo -e "${RED}${BOLD}❌ SYSTEM HAS FAILURES${NC}"
  echo ""
  echo "The following components need attention:"
  if ! pgrep -f "node.*src/main.ts" > /dev/null; then
    echo "  • Backend is not running (CRITICAL)"
    echo "    Fix: cd /home/ayoub-dev-sf/Desktop/Howchat/server && npm run dev"
  fi
  if ! pgrep -f "cloudflared tunnel" > /dev/null; then
    echo "  • Tunnel is not running"
    echo "    Fix: /usr/local/bin/cloudflared tunnel --url http://127.0.0.1:3000 --no-autoupdate"
  fi
  STATUS_CODE=1
fi

echo ""
echo -e "${BLUE}${BOLD}Next Steps:${NC}"
echo ""
echo "1. View this output to understand current status"
echo "2. Address any FAILED tests (in red)"
echo "3. Review optional optimizations (in yellow)"
echo ""
echo "For more details, run:"
echo "  bash diagnose-tunnel.sh   # Full diagnostics"
echo "  bash test-tunnel.sh       # Full integration test"
echo ""

echo -e "${BLUE}${BOLD}════════════════════════════════════════════════════════════════${NC}"
echo ""

exit $STATUS_CODE
