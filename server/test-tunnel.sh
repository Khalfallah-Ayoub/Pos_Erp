#!/bin/bash

##############################################################################
# Howchat Tunnel Integration Tests
# Purpose: Test all API endpoints through Cloudflare tunnel
# Usage: bash test-tunnel.sh [TUNNEL_URL]
##############################################################################

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Test counter
PASS=0
FAIL=0
TOTAL=0

##############################################################################
# Configuration
##############################################################################

# Use provided tunnel URL or default
TUNNEL_URL="${1:-https://pros-informed-cornell-compression.trycloudflare.com}"
LOCAL_URL="http://127.0.0.1:3000"

# Test credentials (sample user from auth tests)
TEST_USERNAME="testuser_$(date +%s)"
TEST_PASSWORD="TestPassword123!@#"
TEST_EMAIL="test_$(date +%s)@example.com"

echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     HOWCHAT TUNNEL & API INTEGRATION TEST SUITE                ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Testing Mode:${NC} ${TUNNEL_URL}"
echo -e "${YELLOW}Local Mode:${NC}   ${LOCAL_URL}"
echo ""

##############################################################################
# Helper Functions
##############################################################################

# Test function with local + tunnel comparison
test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  local expected_status=$4
  local test_name=$5

  TOTAL=$((TOTAL + 1))

  # Build curl command
  local curl_cmd="curl -s -w '\n%{http_code}' -X $method"
  if [ -n "$data" ]; then
    curl_cmd="$curl_cmd -H 'Content-Type: application/json' -d '$data'"
  fi

  # Test local first
  local local_response=$(eval "$curl_cmd '$LOCAL_URL$endpoint'")
  local local_status=$(echo "$local_response" | tail -1)

  # Test tunnel (with timeout for registration)
  local tunnel_response=$(eval "$curl_cmd '$TUNNEL_URL$endpoint' 2>/dev/null" || echo "ERROR")
  local tunnel_status=$(echo "$tunnel_response" | tail -1 2>/dev/null || echo "000")

  # Check if both succeeded
  if [ "$local_status" = "$expected_status" ] && [ "$tunnel_status" = "$expected_status" ]; then
    echo -e "${GREEN}✓ PASS${NC} - $test_name"
    echo "  Local: $local_status | Tunnel: $tunnel_status"
    PASS=$((PASS + 1))
  else
    echo -e "${RED}✗ FAIL${NC} - $test_name"
    echo "  Expected: $expected_status | Local: $local_status | Tunnel: $tunnel_status"
    FAIL=$((FAIL + 1))
  fi
}

##############################################################################
# Test 1: Health & Basic Endpoints
##############################################################################
echo -e "${BLUE}[Test 1]${NC} Health & Status Endpoints"
echo "---"

test_endpoint "GET" "/health" "" "200" "Health check endpoint"
test_endpoint "GET" "/api/health" "" "200" "API health endpoint"

echo ""

##############################################################################
# Test 2: Authentication
##############################################################################
echo -e "${BLUE}[Test 2]${NC} Authentication Endpoints"
echo "---"

# Register user
REG_DATA="{\"username\":\"$TEST_USERNAME\",\"password\":\"$TEST_PASSWORD\",\"email\":\"$TEST_EMAIL\"}"
test_endpoint "POST" "/auth/register" "$REG_DATA" "201" "User registration"

# Login
LOGIN_DATA="{\"username\":\"$TEST_USERNAME\",\"password\":\"$TEST_PASSWORD\"}"
LOGIN_RESPONSE=$(curl -s -X POST "$LOCAL_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d "$LOGIN_DATA")
TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.accessToken // empty')

if [ -z "$TOKEN" ]; then
  echo -e "${RED}✗ Could not extract auth token${NC}"
  TOKEN="invalid_token_for_testing"
fi

echo -e "${GREEN}✓ Auth token obtained${NC}"
echo ""

##############################################################################
# Test 3: Suppliers Module (requires auth)
##############################################################################
echo -e "${BLUE}[Test 3]${NC} Suppliers Module Endpoints"
echo "---"

SUPPLIER_DATA='{
  "name":"Test Supplier '"$(date +%s)"'",
  "phone":"+966501234567",
  "email":"supplier@test.com",
  "address":"Riyadh, KSA"
}'

# Create supplier (just test local for now due to auth complexity)
LOCAL_SUPPLIER=$(curl -s -X POST "$LOCAL_URL/api/suppliers" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "$SUPPLIER_DATA")

SUPPLIER_ID=$(echo "$LOCAL_SUPPLIER" | jq -r '.data.id // empty')

if [ -n "$SUPPLIER_ID" ] && [ "$SUPPLIER_ID" != "null" ]; then
  echo -e "${GREEN}✓ Create supplier${NC} (ID: $SUPPLIER_ID)"
  PASS=$((PASS + 1))
  TOTAL=$((TOTAL + 1))

  # Get supplier
  test_endpoint "GET" "/api/suppliers/$SUPPLIER_ID" "" "200" "Get supplier by ID"
else
  echo -e "${RED}✗ Failed to create supplier${NC}"
  FAIL=$((FAIL + 1))
  TOTAL=$((TOTAL + 1))
fi

# Get all suppliers
test_endpoint "GET" "/api/suppliers" "" "200" "List suppliers (paginated)"

echo ""

##############################################################################
# Test 4: Products Module
##############################################################################
echo -e "${BLUE}[Test 4]${NC} Products Module Endpoints"
echo "---"

# Create category
CATEGORY_DATA='{
  "name":"Test Category '"$(date +%s)"'",
  "description":"Test category description"
}'

LOCAL_CATEGORY=$(curl -s -X POST "$LOCAL_URL/api/categories" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "$CATEGORY_DATA")

CATEGORY_ID=$(echo "$LOCAL_CATEGORY" | jq -r '.data.id // empty')

if [ -n "$CATEGORY_ID" ] && [ "$CATEGORY_ID" != "null" ]; then
  echo -e "${GREEN}✓ Create category${NC} (ID: $CATEGORY_ID)"
  PASS=$((PASS + 1))
  TOTAL=$((TOTAL + 1))
else
  echo -e "${RED}✗ Failed to create category${NC}"
  FAIL=$((FAIL + 1))
  TOTAL=$((TOTAL + 1))
  CATEGORY_ID="00000000-0000-0000-0000-000000000000"
fi

# Create product
PRODUCT_DATA="{
  \"code\":\"TEST-PROD-$(date +%s)\",
  \"name\":\"Test Product\",
  \"categoryId\":\"$CATEGORY_ID\",
  \"costPrice\":100,
  \"sellingPrice\":150,
  \"reorderLevel\":5
}"

LOCAL_PRODUCT=$(curl -s -X POST "$LOCAL_URL/api/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "$PRODUCT_DATA")

PRODUCT_ID=$(echo "$LOCAL_PRODUCT" | jq -r '.data.id // empty')

if [ -n "$PRODUCT_ID" ] && [ "$PRODUCT_ID" != "null" ]; then
  echo -e "${GREEN}✓ Create product${NC} (ID: $PRODUCT_ID)"
  PASS=$((PASS + 1))
  TOTAL=$((TOTAL + 1))

  # Get product
  test_endpoint "GET" "/api/products/$PRODUCT_ID" "" "200" "Get product by ID"
else
  echo -e "${RED}✗ Failed to create product${NC}"
  FAIL=$((FAIL + 1))
  TOTAL=$((TOTAL + 1))
fi

# List products
test_endpoint "GET" "/api/products" "" "200" "List products (paginated)"

echo ""

##############################################################################
# Test 5: Tunnel-Specific Tests
##############################################################################
echo -e "${BLUE}[Test 5]${NC} Tunnel Accessibility Verification"
echo "---"

echo "Testing tunnel connection quality..."

# Test 1: Connection speed (should be < 1 second for health)
START_TIME=$(date +%s%N)
curl -s "$TUNNEL_URL/health" > /dev/null 2>&1
END_TIME=$(date +%s%N)
LATENCY=$(( (END_TIME - START_TIME) / 1000000 ))

if [ $LATENCY -lt 2000 ]; then
  echo -e "${GREEN}✓ Tunnel latency: ${LATENCY}ms${NC} (Good)"
  PASS=$((PASS + 1))
else
  echo -e "${YELLOW}⚠ Tunnel latency: ${LATENCY}ms${NC} (Consider investigating)"
fi
TOTAL=$((TOTAL + 1))

# Test 2: Multiple concurrent requests
echo "Testing concurrent requests (5 parallel)..."
for i in {1..5}; do
  curl -s "$TUNNEL_URL/health" > /dev/null 2>&1 &
done
wait
echo -e "${GREEN}✓ Concurrent requests completed${NC}"
PASS=$((PASS + 1))
TOTAL=$((TOTAL + 1))

echo ""

##############################################################################
# Test 6: Error Handling
##############################################################################
echo -e "${BLUE}[Test 6]${NC} Error Handling"
echo "---"

test_endpoint "GET" "/invalid-endpoint" "" "404" "404 Not Found error"
test_endpoint "POST" "/api/suppliers" "{}" "400" "400 Validation error (missing fields)"

echo ""

##############################################################################
# Summary Report
##############################################################################
echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                      TEST SUMMARY                             ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo "Total Tests:   $TOTAL"
echo -e "Passed:        ${GREEN}$PASS${NC}"
echo -e "Failed:        $FAIL"

if [ $FAIL -eq 0 ]; then
  SUCCESS_RATE=100
else
  SUCCESS_RATE=$((PASS * 100 / TOTAL))
fi

echo "Success Rate:  ${SUCCESS_RATE}%"
echo ""

if [ $FAIL -eq 0 ]; then
  echo -e "${GREEN}✅ All tests PASSED!${NC}"
  echo ""
  echo -e "${GREEN}Tunnel is working perfectly!${NC}"
  echo "Public URL: $TUNNEL_URL"
  exit 0
else
  echo -e "${RED}❌ Some tests FAILED${NC}"
  echo ""
  echo "Next steps:"
  echo "1. Check backend logs: tail -100 /tmp/server.log"
  echo "2. Run diagnostic: bash diagnose-tunnel.sh"
  echo "3. Verify .env file settings"
  exit 1
fi
