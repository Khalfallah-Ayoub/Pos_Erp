#!/bin/bash

##############################################################################
# Howchat - Complete Setup & Maintenance Script
# Purpose: Setup, start, stop, and manage tunnel and backend
# Usage: bash setup-and-manage.sh [start|stop|restart|status|test|install]
##############################################################################

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Paths
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Try to find cloudflared binary in multiple locations
if [ -f "/usr/local/bin/cloudflared" ]; then
  CLOUDFLARE_BIN="/usr/local/bin/cloudflared"
elif [ -f "/tmp/cloudflared" ]; then
  CLOUDFLARE_BIN="/tmp/cloudflared"
else
  CLOUDFLARE_BIN="cloudflared"  # fallback to system PATH
fi

TUNNEL_LOG="/tmp/cloudflare-tunnel.log"
SERVER_LOG="/tmp/howchat-server.log"

##############################################################################
# Helper Functions
##############################################################################

log_info() {
  echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
  echo -e "${GREEN}[OK]${NC} $1"
}

log_warn() {
  echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
  echo -e "${RED}[ERROR]${NC} $1"
}

##############################################################################
# Installation
##############################################################################

install_cloudflare() {
  log_info "Installing Cloudflare cloudflared binary..."

  # Check platform
  if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    ARCH=$(uname -m)
    if [ "$ARCH" = "x86_64" ]; then
      URL="https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64"
    elif [ "$ARCH" = "aarch64" ]; then
      URL="https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64"
    else
      log_error "Unsupported architecture: $ARCH"
      return 1
    fi
  elif [[ "$OSTYPE" == "darwin"* ]]; then
    ARCH=$(uname -m)
    if [ "$ARCH" = "x86_64" ]; then
      URL="https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64"
    elif [ "$ARCH" = "arm64" ]; then
      URL="https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-arm64"
    else
      log_error "Unsupported architecture: $ARCH"
      return 1
    fi
  else
    log_error "Unsupported OS: $OSTYPE"
    return 1
  fi

  log_info "Downloading from: $URL"

  if ! curl -L "$URL" -o "$CLOUDFLARE_BIN" 2>/dev/null; then
    # Try direct GitHub release
    VERSION=$(curl -s https://api.github.com/repos/cloudflare/cloudflared/releases/latest | grep tag_name | cut -d':' -f2 | tr -d ' ",' | head -1)
    if [ -z "$VERSION" ]; then
      log_error "Could not determine latest cloudflared version"
      return 1
    fi

    URL="https://github.com/cloudflare/cloudflared/releases/download/$VERSION/cloudflared-linux-amd64"
    log_info "Trying: $URL"
    curl -L "$URL" -o "$CLOUDFLARE_BIN" 2>/dev/null
  fi

  chmod +x "$CLOUDFLARE_BIN"
  log_success "Cloudflared installed at $CLOUDFLARE_BIN"
  "$CLOUDFLARE_BIN" --version
}

##############################################################################
# Check Prerequisites
##############################################################################

check_prerequisites() {
  log_info "Checking prerequisites..."

  # Node.js
  if ! command -v node &> /dev/null; then
    log_error "Node.js not installed"
    return 1
  fi
  NODE_VERSION=$(node -v)
  log_success "Node.js $NODE_VERSION"

  # npm
  if ! command -v npm &> /dev/null; then
    log_error "npm not installed"
    return 1
  fi
  NPM_VERSION=$(npm -v)
  log_success "npm $NPM_VERSION"

  # PostgreSQL
  if command -v psql &> /dev/null; then
    log_success "PostgreSQL client available"
  else
    log_warn "PostgreSQL client not installed (optional)"
  fi

  # .env file
  if [ -f "$SCRIPT_DIR/.env" ]; then
    log_success ".env file found"
  else
    log_error ".env file missing at $SCRIPT_DIR/.env"
    return 1
  fi

  # cloudflared binary
  if [ ! -f "$CLOUDFLARE_BIN" ]; then
    log_warn "cloudflared binary not found"
    log_info "Running installation..."
    install_cloudflare || return 1
  else
    log_success "cloudflared binary found"
  fi

  return 0
}

##############################################################################
# Backend Management
##############################################################################

start_backend() {
  log_info "Starting backend server..."

  # Check if already running
  if pgrep -f "node.*src/main.ts" > /dev/null; then
    log_warn "Backend already running"
    return 0
  fi

  cd "$SCRIPT_DIR"

  # Start in background with log output
  npm run dev > "$SERVER_LOG" 2>&1 &
  BACKEND_PID=$!

  log_info "Backend started (PID: $BACKEND_PID)"
  log_info "Waiting for backend to initialize..."

  # Wait for backend to be ready
  for i in {1..30}; do
    if curl -s http://localhost:3000/health > /dev/null 2>&1; then
      log_success "Backend is ready"
      return 0
    fi
    echo -n "."
    sleep 1
  done

  echo ""
  log_error "Backend failed to initialize within 30 seconds"
  echo "Recent logs:"
  tail -20 "$SERVER_LOG"
  return 1
}

stop_backend() {
  log_info "Stopping backend server..."

  pkill -f "node.*src/main.ts" || true
  pkill -f "npm.*dev" || true

  log_success "Backend stopped"
}

##############################################################################
# Tunnel Management
##############################################################################

start_tunnel() {
  log_info "Starting Cloudflare tunnel..."

  # Check if already running
  if pgrep -f "cloudflared tunnel" > /dev/null; then
    log_warn "Tunnel already running"
    return 0
  fi

  # Terminal compatibility - just use standard output
  log_info "To see tunnel connection output, check: $TUNNEL_LOG"

  "$CLOUDFLARE_BIN" tunnel \
    --url http://127.0.0.1:3000 \
    --no-autoupdate \
    > "$TUNNEL_LOG" 2>&1 &

  TUNNEL_PID=$!
  log_info "Tunnel started (PID: $TUNNEL_PID)"

  # Wait a bit for tunnel to register
  log_info "Waiting for tunnel to register..."
  sleep 10

  # Try to get the public URL
  if [ -f "$TUNNEL_LOG" ]; then
    TUNNEL_URL=$(grep -oP '(?<=https://)[^ ]*trycloudflare\.com' "$TUNNEL_LOG" | head -1)
    if [ -n "$TUNNEL_URL" ]; then
      log_success "Tunnel URL: https://$TUNNEL_URL"
      echo "Save this URL - it's your public endpoint!"
      return 0
    fi
  fi

  log_warn "Could not extract tunnel URL from logs"
  log_info "Check tunnel logs: tail -50 $TUNNEL_LOG"
  return 0
}

stop_tunnel() {
  log_info "Stopping Cloudflare tunnel..."

  pkill -f "cloudflared tunnel" || true

  log_success "Tunnel stopped"
}

##############################################################################
# Status Checking
##############################################################################

check_status() {
  echo ""
  echo -e "${BLUE}════════════════════════════════════════${NC}"
  echo -e "${BLUE}      HOWCHAT SYSTEM STATUS               ${NC}"
  echo -e "${BLUE}════════════════════════════════════════${NC}"
  echo ""

  # Backend
  echo -e "${BLUE}Backend:${NC}"
  if pgrep -f "node.*src/main.ts" > /dev/null; then
    echo -e "  ${GREEN}✓ Running${NC}"
    BACKEND_RESPONSE=$(curl -s -w "\n%{http_code}" http://localhost:3000/health 2>/dev/null)
    STATUS_CODE=$(echo "$BACKEND_RESPONSE" | tail -1)
    if [ "$STATUS_CODE" = "200" ]; then
      echo -e "  ${GREEN}✓ Responding${NC} (HTTP 200)"
    else
      echo -e "  ${RED}✗ Not responding${NC} (HTTP $STATUS_CODE)"
    fi
  else
    echo -e "  ${RED}✗ Not running${NC}"
  fi

  # Tunnel
  echo ""
  echo -e "${BLUE}Tunnel:${NC}"
  if pgrep -f "cloudflared tunnel" > /dev/null; then
    echo -e "  ${GREEN}✓ Running${NC}"

    if [ -f "$TUNNEL_LOG" ]; then
      TUNNEL_URL=$(grep -oP '(?<=https://)[^ ]*trycloudflare\.com' "$TUNNEL_LOG" | tail -1)
      if [ -n "$TUNNEL_URL" ]; then
        echo -e "  Public URL: ${GREEN}https://$TUNNEL_URL${NC}"

        # Test tunnel
        TUNNEL_TEST=$(curl -s -w "%{http_code}" https://$TUNNEL_URL/health 2>/dev/null | tail -1)
        if [ "$TUNNEL_TEST" = "200" ]; then
          echo -e "  ${GREEN}✓ Responding${NC} (HTTP 200)"
        else
          echo -e "  ${YELLOW}⚠ Status: $TUNNEL_TEST${NC}"
        fi
      else
        echo -e "  ${YELLOW}⚠ Could not determine public URL${NC}"
      fi
    fi
  else
    echo -e "  ${RED}✗ Not running${NC}"
  fi

  # Database
  echo ""
  echo -e "${BLUE}Database:${NC}"
  if command -v psql &> /dev/null; then
    if psql -U postgres -h localhost -d howchat -c "SELECT 1" 2>/dev/null | grep -q "1"; then
      echo -e "  ${GREEN}✓ Accessible${NC}"
    else
      echo -e "  ${RED}✗ Not accessible${NC}"
    fi
  else
    echo -e "  ${YELLOW}⚠ Cannot test (psql not available)${NC}"
  fi

  echo ""
  echo -e "${BLUE}════════════════════════════════════════${NC}"
  echo ""
}

##############################################################################
# Main Command Handler
##############################################################################

main() {
  COMMAND=${1:-status}

  case "$COMMAND" in
    install)
      check_prerequisites || exit 1
      install_cloudflare
      ;;

    check)
      check_prerequisites || exit 1
      ;;

    start)
      log_info "Starting Howchat stack..."
      check_prerequisites || exit 1
      start_backend || exit 1
      start_tunnel || exit 1
      sleep 2
      check_status
      ;;

    stop)
      log_info "Stopping Howchat stack..."
      stop_backend
      stop_tunnel
      ;;

    restart)
      log_info "Restarting Howchat stack..."
      stop_backend
      stop_tunnel
      sleep 2
      start_backend || exit 1
      start_tunnel || exit 1
      sleep 2
      check_status
      ;;

    status)
      check_status
      ;;

    test)
      log_info "Running integration tests..."
      if [ ! -f "$SCRIPT_DIR/test-tunnel.sh" ]; then
        log_error "test-tunnel.sh not found"
        exit 1
      fi
      bash "$SCRIPT_DIR/test-tunnel.sh"
      ;;

    diagnose)
      log_info "Running diagnostics..."
      if [ ! -f "$SCRIPT_DIR/diagnose-tunnel.sh" ]; then
        log_error "diagnose-tunnel.sh not found"
        exit 1
      fi
      bash "$SCRIPT_DIR/diagnose-tunnel.sh"
      ;;

    logs)
      echo -e "${BLUE}Backend Logs:${NC}"
      tail -50 "$SERVER_LOG"
      echo ""
      echo -e "${BLUE}Tunnel Logs:${NC}"
      tail -50 "$TUNNEL_LOG"
      ;;

    *)
      echo "Usage: $0 {start|stop|restart|status|test|diagnose|check|install|logs}"
      echo ""
      echo "Commands:"
      echo "  start       - Start backend and tunnel"
      echo "  stop        - Stop backend and tunnel"
      echo "  restart     - Restart both services"
      echo "  status      - Show current status"
      echo "  test        - Run integration tests"
      echo "  diagnose    - Run diagnostic tests"
      echo "  check       - Check prerequisites"
      echo "  install     - Install cloudflared binary"
      echo "  logs        - Show recent logs"
      exit 1
      ;;
  esac
}

main "$@"
