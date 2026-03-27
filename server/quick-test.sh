#!/bin/bash

##############################################################################
# Howchat - Simple Quick Test
# Purpose: Test if everything is working without prerequisites
# Usage: bash quick-test.sh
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

echo -e "${BLUE}${BOLD}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}${BOLD}║          HOWCHAT QUICK TEST - System Validation               ║${NC}"
echo -e "${BLUE}${BOLD}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""

##############################################################################
# Test 1: Backend Connectivity
##############################################################################
echo -e "${BLUE}[TEST 1]${NC} Backend Connectivity"
echo "---"

HEALTH=$(curl -s -w "%{http_code}" -o /dev/null http://127.0.0.1:3000/health 2>/dev/null)

if [ "$HEALTH" = "200" ]; then
  echo -e "${GREEN}✓ Backend is running and responding${NC}"
  echo "  Endpoint: http://127.0.0.1:3000"
  echo "  Status: HTTP 200 OK"
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ Backend is NOT responding${NC}"
  echo "  Status: HTTP $HEALTH"
  echo "  Fix: Run 'npm run dev' in /server directory"
  FAIL=$((FAIL + 1))
fi

echo ""

##############################################################################
# Test 2: Database Connection
##############################################################################
echo -e "${BLUE}[TEST 2]${NC} Database Connection"
echo "---"

if command -v psql &> /dev/null; then
  DB_TEST=$(psql -U postgres -h localhost -d howchat -c "SELECT 1" 2>/dev/null | grep "1" || echo "FAILED")
  if [ "$DB_TEST" = " 1" ]; then
    echo -e "${GREEN}✓ PostgreSQL database is accessible${NC}"
    PASS=$((PASS + 1))
  else
    echo -e "${RED}✗ PostgreSQL database query failed${NC}"
    FAIL=$((FAIL + 1))
  fi
else
  echo -e "${YELLOW}⚠ psql not available - skipping database test${NC}"
  echo "  Install: sudo apt-get install postgresql-client"
fi

echo ""

##############################################################################
# Test 3: API Endpoints
##############################################################################
echo -e "${BLUE}[TEST 3]${NC} API Endpoints"
echo "---"

# Get auth token
read -p "Enter username for testing [testuser]: " USERNAME
USERNAME=${USERNAME:-testuser}

read -sp "Enter password for testing [leave empty to skip auth tests]: " PASSWORD
echo ""

if [ -n "$PASSWORD" ]; then
  # Try to login
  LOGIN_RESPONSE=$(curl -s -X POST http://127.0.0.1:3000/auth/login \
    -H 'Content-Type: application/json' \
    -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}" 2>/dev/null)

  TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.accessToken // empty' 2>/dev/null || echo "")

  if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ]; then
    echo -e "${GREEN}✓ Authentication successful${NC}"
    PASS=$((PASS + 1))

    # Test GET suppliers with auth
    SUPPLIERS=$(curl -s -w "%{http_code}" -o /tmp/suppliers.json \
      -H "Authorization: Bearer $TOKEN" \
      http://127.0.0.1:3000/api/suppliers 2>/dev/null)

    if [ "$SUPPLIERS" = "200" ]; then
      COUNT=$(jq '.data | length' /tmp/suppliers.json 2>/dev/null || echo "?")
      echo -e "${GREEN}✓ Suppliers endpoint working${NC}"
      echo "  Found: $COUNT suppliers"
      PASS=$((PASS + 1))
    else
      echo -e "${YELLOW}⚠ Suppliers endpoint returned HTTP $SUPPLIERS${NC}"
      FAIL=$((FAIL + 1))
    fi
  else
    echo -e "${YELLOW}⚠ Authentication failed (invalid credentials?)${NC}"
    echo "  Response: $(echo "$LOGIN_RESPONSE" | jq -r '.error.message // empty')"
  fi
else
  echo -e "${YELLOW}⚠ Skipped auth tests (no password provided)${NC}"
fi

echo ""

##############################################################################
# Test 4: Cloudflare Tunnel Status
##############################################################################
echo -e "${BLUE}[TEST 4]${NC} Cloudflare Tunnel Status"
echo "---"

if pgrep -f "cloudflared tunnel" > /dev/null; then
  echo -e "${GREEN}✓ Cloudflared tunnel daemon is running${NC}"
  PASS=$((PASS + 1))

  # Try to get tunnel URL
  echo -e "${YELLOW}Note:${NC} Quick Tunnel URL is temporary and changes on restart"
  echo "  To get the URL: check tunnel process or run 'pgrep -a cloudflared'"
else
  echo -e "${RED}✗ Cloudflared tunnel daemon is NOT running${NC}"
  echo "  Fix: Run '/usr/local/bin/cloudflared tunnel --url http://127.0.0.1:3000 --no-autoupdate'"
  FAIL=$((FAIL + 1))
fi

echo ""

##############################################################################
# Test 5: System Requirements
##############################################################################
echo -e "${BLUE}[TEST 5]${NC} System Requirements"
echo "---"

# Node.js
NODE_VERSION=$(node -v 2>/dev/null || echo "NOT FOUND")
if [[ "$NODE_VERSION" != "NOT FOUND" ]]; then
  echo -e "${GREEN}✓ Node.js $NODE_VERSION${NC}"
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ Node.js not found${NC}"
  FAIL=$((FAIL + 1))
fi

# npm
if npm -v > /dev/null 2>&1; then
  NPM_VERSION=$(npm -v)
  echo -e "${GREEN}✓ npm $NPM_VERSION${NC}"
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ npm not found${NC}"
  FAIL=$((FAIL + 1))
fi

# cloudflared
if command -v /usr/local/bin/cloudflared &> /dev/null; then
  CF_VERSION=$(/usr/local/bin/cloudflared --version 2>/dev/null | head -1)
  echo -e "${GREEN}✓ cloudflared ($CF_VERSION)${NC}"
  PASS=$((PASS + 1))
else
  echo -e "${RED}✗ cloudflared not found${NC}"
  echo "  Location checked: /usr/local/bin/cloudflared"
  FAIL=$((FAIL + 1))
fi

echo ""
echo -e "${BLUE}${BOLD}════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}${BOLD}                        TEST SUMMARY                           ${NC}"
echo -e "${BLUE}${BOLD}════════════════════════════════════════════════════════════════${NC}"
echo ""
echo "Total Tests:   $((PASS + FAIL))"
echo -e "Passed:        ${GREEN}${BOLD}$PASS${NC}"
echo -e "Failed:        ${RED}${BOLD}$FAIL${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
  echo -e "${GREEN}${BOLD}✅ ALL TESTS PASSED!${NC}"
  echo ""
  echo "Your Howchat system is ready to use!"
  echo ""
  echo "Next steps:"
  echo "1. Backend is running at: http://127.0.0.1:3000"
  echo "2. Tunnel is active (for remote access)"
  echo "3. Database is connected"
  echo ""
else
  echo -e "${RED}${BOLD}❌ SOME TESTS FAILED${NC}"
  echo ""
  echo "Please fix the failed tests above before proceeding."
  echo "For help, run: bash diagnose-tunnel.sh"
  echo ""
fi
