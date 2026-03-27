#!/bin/bash

# Howchat Cloudflare Tunnel - System Setup Script
# This script completes Phase 2 installation

set -e

CLOUDFLARED="/tmp/cloudflared"
CONFIG_DIR="$HOME/.cloudflared"
SERVICE_FILE="/etc/systemd/system/cloudflared-tunnel.service"
SERVICE_TEMPLATE="$PWD/cloudflared-tunnel.service.template"
TUNNEL_NAME="howchat-tunnel"

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  🚀 Phase 2: Cloudflare Tunnel - System Setup                  ║"
echo "║  Final Installation & Configuration                            ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Verify prerequisites
echo "1️⃣  Checking prerequisites..."
if [ ! -f "$CLOUDFLARED" ]; then
    echo "❌ cloudflared not found"
    exit 1
fi

if [ ! -f "$SERVICE_TEMPLATE" ]; then
    echo "❌ Service template not found"
    exit 1
fi

echo "✅ All prerequisites verified"
echo ""

# Display current status
echo "2️⃣  Current Installation Status:"
echo "   - cloudflared version: $($CLOUDFLARED --version)"
echo "   - config directory: $CONFIG_DIR"
echo "   - tunnel name: $TUNNEL_NAME"
echo ""

# Get tunnel token
echo "3️⃣  Tunnel Configuration:"
echo ""
echo "   Option A: Test locally first"
echo "   ────────────────────────────"
echo "   Run: /tmp/cloudflared tunnel run --token YOUR_TOKEN"
echo "   Test tunnel connectivity before installing service"
echo ""
echo "   Option B: Install as systemd service (persistent)"
echo "   ───────────────────────────────────────────────────"
echo "   Automatic restart on failure"
echo "   Runs on boot"
echo "   Monitored by system"
echo ""

read -p "Do you have your Cloudflare token ready? (yes/no): " HAVE_TOKEN

if [ "$HAVE_TOKEN" != "yes" ]; then
    echo ""
    echo "📋 Getting Your Token:"
    echo "1. Go to: https://dash.cloudflare.com/"
    echo "2. Create tunnel named: $TUNNEL_NAME"
    echo "3. Copy the installation TOKEN"
    echo "4. Run this script again"
    echo ""
    exit 0
fi

read -p "Paste your Cloudflare tunnel token: " TUNNEL_TOKEN

if [ -z "$TUNNEL_TOKEN" ]; then
    echo "❌ Token cannot be empty"
    exit 1
fi

echo ""
echo "4️⃣  Testing tunnel connectivity..."
echo "   Starting tunnel for 10 seconds..."
echo ""

timeout 10 /tmp/cloudflared tunnel run --token "$TUNNEL_TOKEN" 2>&1 | tail -5 &
sleep 3

if pgrep -f "cloudflared tunnel run" > /dev/null; then
    echo "✅ Tunnel started successfully!"
    killall cloudflared 2>/dev/null || true
    sleep 1
else
    echo "❌ Failed to start tunnel"
    echo "   Check token and try again"
    exit 1
fi

echo ""
echo "5️⃣  Setup Options:"
echo "   1. Install as systemd service (recommended)"
echo "   2. Manual token-only setup"
echo ""

read -p "Choose option (1 or 2): " SETUP_TYPE

if [ "$SETUP_TYPE" = "1" ]; then
    echo ""
    echo "6️⃣  Installing systemd service..."
    echo ""

    # Create service file with token
    sed "s|YOUR_TOKEN_HERE|$TUNNEL_TOKEN|g" "$SERVICE_TEMPLATE" > /tmp/cloudflared-tunnel.service

    echo "   Service file created"
    echo "   Location: /tmp/cloudflared-tunnel.service"
    echo ""
    echo "   To complete installation, run:"
    echo "   sudo cp /tmp/cloudflared-tunnel.service $SERVICE_FILE"
    echo "   sudo systemctl daemon-reload"
    echo "   sudo systemctl enable cloudflared-tunnel"
    echo "   sudo systemctl start cloudflared-tunnel"
    echo ""
    echo "   Check status:"
    echo "   sudo systemctl status cloudflared-tunnel"
    echo ""

else
    echo ""
    echo "6️⃣  Token-only setup complete"
    echo ""
    echo "   To start tunnel manually:"
    echo "   /tmp/cloudflared tunnel run --token \"$TUNNEL_TOKEN\""
    echo ""
fi

echo ""
echo "✨ Phase 2 Installation Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Configure DNS records in Cloudflare Dashboard"
echo "2. Test remote access: https://api.yourdomain.com/health"
echo "3. Verify all endpoints working"
echo "4. Monitor tunnel logs: journalctl -u cloudflared-tunnel -f"
echo ""
