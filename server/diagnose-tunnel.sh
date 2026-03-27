#!/bin/bash

##############################################################################
# Cloudflare Tunnel Diagnostic Script
# Purpose: Diagnose tunnel connectivity, backend, and provide fixes
# Usage: bash diagnose-tunnel.sh
##############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}====== HOWCHAT TUNNEL DIAGNOSTIC REPORT ======${NC}"
echo "Timestamp: $(date)"
echo ""

##############################################################################
# 1. Check Backend Status
##############################################################################
echo -e "${BLUE}[1] Backend Status${NC}"
echo "---"

# Check if localhost:3000 is responding
BACKEND_LOCAL=$(curl -s -w "%{http_code}" -o /tmp/backend_response.json http://localhost:3000/health 2>&1)
if [ "$BACKEND_LOCAL" = "200" ]; then
  echo -e "${GREEN}✓ Backend responding locally on http://localhost:3000${NC}"
  echo "  Response: $(cat /tmp/backend_response.json)"
else
  echo -e "${RED}✗ Backend NOT responding on http://localhost:3000${NC}"
  echo "  HTTP Status: $BACKEND_LOCAL"
fi

# Check on IPv4
BACKEND_IPV4=$(curl -s -w "%{http_code}" -o /tmp/backend_response.json http://127.0.0.1:3000/health 2>&1)
if [ "$BACKEND_IPV4" = "200" ]; then
  echo -e "${GREEN}✓ Backend responding on http://127.0.0.1:3000 (IPv4)${NC}"
else
  echo -e "${RED}✗ Backend NOT responding on http://127.0.0.1:3000${NC}"
fi

echo ""

##############################################################################
# 2. Check Cloudflared Process
##############################################################################
echo -e "${BLUE}[2] Cloudflared Tunnel Process${NC}"
echo "---"

CF_PID=$(pgrep -f "cloudflared tunnel" | tail -1)
if [ -z "$CF_PID" ]; then
  echo -e "${RED}✗ Cloudflared tunnel is NOT running${NC}"
  echo "  To start: /tmp/cloudflared tunnel --url http://127.0.0.1:3000 --no-autoupdate"
else
  echo -e "${GREEN}✓ Cloudflared tunnel is running (PID: $CF_PID)${NC}"
  ps aux | grep $CF_PID | grep -v grep | awk '{print "  Command:", $NF}'
  echo "  Started: $(ps -o etimes= -p $CF_PID | awk '{print $1}') seconds ago"
fi

echo ""

##############################################################################
# 3. Check Tunnel Connectivity
##############################################################################
echo -e "${BLUE}[3] Tunnel Connectivity${NC}"
echo "---"

# Check if the tunnel is listening on a port
TUNNEL_PORT=$(netstat -tulpn 2>/dev/null | grep cloudflared | awk '{print $4}' | grep -o ':[0-9]*' | tail -1 | tr -d ':' || echo "")
if [ -n "$TUNNEL_PORT" ]; then
  echo -e "${GREEN}✓ Tunnel listening on port $TUNNEL_PORT${NC}"
else
  echo -e "${YELLOW}⚠ Could not determine tunnel listening port${NC}"
fi

# Try to get tunnel URL from process output
echo "Checking tunnel URL from recent startup..."

echo ""

##############################################################################
# 4. Check Network Configuration
##############################################################################
echo -e "${BLUE}[4] Network Configuration${NC}"
echo "---"

# Check UDP buffer settings
RMem=$(cat /proc/sys/net/core/rmem_max 2>/dev/null || echo "0")
WMem=$(cat /proc/sys/net/core/wmem_max 2>/dev/null || echo "0")

echo "UDP Buffer Settings:"
echo "  rmem_max: $RMem bytes (ideal: 7500000+)"
echo "  wmem_max: $WMem bytes (ideal: 7500000+)"

if [ "$RMem" -lt 7500000 ] || [ "$WMem" -lt 7500000 ]; then
  echo -e "${YELLOW}⚠ UDP buffers may be too small for optimal QUIC performance${NC}"
else
  echo -e "${GREEN}✓ UDP buffers are properly configured${NC}"
fi

echo ""

##############################################################################
# 5. Check Important Files
##############################################################################
echo -e "${BLUE}[5] Required Files${NC}"
echo "---"

FILES=(
  "/tmp/cloudflared"
  ".env"
)

for file in "${FILES[@]}"; do
  if [ -f "$file" ] || [ -f "$(pwd)/$file" ]; then
    echo -e "${GREEN}✓ $file exists${NC}"
  else
    echo -e "${RED}✗ $file MISSING${NC}"
  fi
done

echo ""

##############################################################################
# 6. Environment Variables
##############################################################################
echo -e "${BLUE}[6] Environment Check${NC}"
echo "---"

if [ -f ".env" ]; then
  echo -e "${GREEN}✓ .env file found${NC}"
  echo "  Database: $(grep DATABASE_URL .env | cut -d'=' -f2 | head -c 50)..."
  echo "  Port: $(grep '^PORT=' .env | cut -d'=' -f2)"
else
  echo -e "${RED}✗ .env file NOT found${NC}"
fi

echo ""

##############################################################################
# 7. Database Connection
##############################################################################
echo -e "${BLUE}[7] Database Connection${NC}"
echo "---"

# Check if psql is available and can connect
if command -v psql &> /dev/null; then
  DB_CONN=$(psql -U postgres -h localhost -d howchat -c "SELECT 1" 2>&1 || echo "FAILED")
  if [ "$DB_CONN" = " ?column? " ]; then
    echo -e "${GREEN}✓ PostgreSQL database is accessible${NC}"
  else
    echo -e "${YELLOW}⚠ Could not verify database connection${NC}"
  fi
else
  echo -e "${YELLOW}⚠ psql not available for database testing${NC}"
fi

echo ""

##############################################################################
# 8. Recommendations
##############################################################################
echo -e "${BLUE}[8] Recommendations${NC}"
echo "---"

if [ -z "$CF_PID" ]; then
  echo -e "${YELLOW}ACTION: Start tunnel in a new terminal${NC}"
  echo "  Command: /tmp/cloudflared tunnel --url http://127.0.0.1:3000 --no-autoupdate"
  echo ""
fi

if [ "$BACKEND_LOCAL" != "200" ]; then
  echo -e "${YELLOW}ACTION: Start backend in a new terminal${NC}"
  echo "  Command: npm run dev"
  echo ""
fi

if [ "$RMem" -lt 7500000 ]; then
  echo -e "${YELLOW}ACTION: Configure UDP buffers (requires sudo)${NC}"
  echo "  Commands:"
  echo "    sudo sysctl -w net.core.rmem_max=7500000"
  echo "    sudo sysctl -w net.core.wmem_max=7500000"
  echo ""
fi

echo -e "${BLUE}====== END DIAGNOSTIC REPORT ======${NC}"
echo ""

##############################################################################
# 9. Quick Start Instructions
##############################################################################
echo -e "${GREEN}📋 QUICK START (3 Terminals)${NC}"
echo "---"
echo ""
echo "Terminal 1 - Backend:"
echo "  $ cd /home/ayoub-dev-sf/Desktop/Howchat/server"
echo "  $ npm run dev"
echo ""
echo "Terminal 2 - Tunnel:"
echo "  $ /tmp/cloudflared tunnel --url http://127.0.0.1:3000 --no-autoupdate"
echo ""
echo "Terminal 3 - Testing:"
echo "  $ # Wait 8-10 seconds for tunnel to register, then:"
echo "  $ bash /home/ayoub-dev-sf/Desktop/Howchat/server/test-tunnel.sh"
echo ""
