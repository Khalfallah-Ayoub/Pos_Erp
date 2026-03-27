#!/bin/bash

# Howchat Cloudflare Tunnel Setup Script
# Phase 2: Remote Access Configuration

set -e

CLOUDFLARED="/tmp/cloudflared"
CONFIG_DIR="$HOME/.cloudflared"
TUNNEL_NAME="howchat-tunnel"
TUNNEL_CONFIG="$CONFIG_DIR/config.yml"
TUNNEL_CREDS="$CONFIG_DIR/$TUNNEL_NAME.json"

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  🚀 Howchat Cloudflare Tunnel - Phase 2 Setup                  ║"
echo "║  Remote Admin Access Configuration                             ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."
if [ ! -f "$CLOUDFLARED" ]; then
    echo "❌ cloudflared not found at $CLOUDFLARED"
    exit 1
fi

mkdir -p "$CONFIG_DIR"
echo "✅ Prerequisites verified"
echo ""

# Option 1: Token-based setup (Quick)
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  Setup Options:                                                ║"
echo "║  1. Token-based (Quick - requires Cloudflare account)          ║"
echo "║  2. Show manual steps                                          ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
read -p "Choose option (1 or 2): " SETUP_OPTION

if [ "$SETUP_OPTION" = "1" ]; then
    echo ""
    echo "📝 Token Setup Instructions:"
    echo "1. Go to: https://dash.cloudflare.com/"
    echo "2. Select your domain"
    echo "3. Go to: Account > Cloudflare Tunnel > Connectors"
    echo "4. Create tunnel named 'howchat-tunnel'"
    echo "5. Copy the Installation token"
    echo ""
    read -p "Paste the tunnel token here: " TUNNEL_TOKEN

    if [ -z "$TUNNEL_TOKEN" ]; then
        echo "❌ Token is empty"
        exit 1
    fi

    # Create credentials file (this is created by tunnel command)
    echo "🔧 Starting tunnel with token..."
    echo "$TUNNEL_TOKEN" > "$TUNNEL_CREDS"
    chmod 600 "$TUNNEL_CREDS"

    echo "✅ Credentials stored at: $TUNNEL_CREDS"
    echo ""
    echo "📋 Configuration ready!"
    echo ""
    echo "To start the tunnel:"
    echo "  $CLOUDFLARED tunnel run --token \"$TUNNEL_TOKEN\""
    echo ""

else
    echo ""
    echo "📋 Manual Setup Steps:"
    echo "1. Open: https://dash.cloudflare.com/"
    echo "2. Go to: Account > Cloudflare Tunnel"
    echo "3. Create a new tunnel named: $TUNNEL_NAME"
    echo "4. Choose 'Cloudflared' as your connector"
    echo "5. Copy the installation command"
    echo "6. Run the command on this machine"
    echo ""
    echo "For more details, see PHASE2_CLOUDFLARE_ANALYSIS.md"
    echo ""
fi

echo ""
echo "✨ Phase 2 setup complete!"
echo ""
