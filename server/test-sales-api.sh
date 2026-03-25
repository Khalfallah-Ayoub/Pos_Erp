#!/bin/bash

# ========================================
# Sales API Test Suite
# ========================================
# Comprehensive testing for all Sales endpoints
# Tests: CRUD, queries, payments, statistics

set -e

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

# Configuration
BASE_URL="http://localhost:3000/api/sales"
TOTAL=0
PASSED=0
FAILED=0

# Test timeout
TIMEOUT=10

# Helper function to test endpoints
test_endpoint() {
  local test_name="$1"
  local method="$2"
  local endpoint="$3"
  local data="$4"
  local expected_status="$5"

  TOTAL=$((TOTAL + 1))
  echo -n "[$TOTAL] Testing: $test_name ... "

  if [ -z "$data" ]; then
    response=$(curl -s -w "\n%{http_code}" -X "$method" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      --max-time $TIMEOUT \
      "$BASE_URL$endpoint")
  else
    response=$(curl -s -w "\n%{http_code}" -X "$method" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      --max-time $TIMEOUT \
      -d "$data" \
      "$BASE_URL$endpoint")
  fi

  status=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')

  if [ "$status" = "$expected_status" ]; then
    echo -e "${GREEN}PASS${NC} (HTTP $status)"
    PASSED=$((PASSED + 1))
    # Extract IDs for dependent tests
    if [[ "$body" =~ \"id\":\"([^\"]+)\" ]]; then
      SALE_ID="${BASH_REMATCH[1]}"
    fi
  else
    echo -e "${RED}FAIL${NC} (Expected $expected_status, got $status)"
    echo "Response: $body"
    FAILED=$((FAILED + 1))
  fi
}

# Generate unique data
TIMESTAMP=$(date +%s)

echo "========================================="
echo "Sales API Test Suite"
echo "========================================="
echo ""
echo "Setting up test environment..."

# Step 1: Authenticate
echo -n "[SETUP] Authenticating... "
auth_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}' \
  http://localhost:3000/auth/login)

TOKEN=$(echo "$auth_response" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
SELLER_ID=$(echo "$auth_response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}FAILED${NC} - Could not authenticate"
  echo "Auth response: $auth_response"
  exit 1
fi
echo -e "${GREEN}OK${NC} (Token: ${TOKEN:0:20}...)"

# Get test data - a product and customer
PRODUCT_QUERY=$(curl -s -H "Authorization: Bearer $TOKEN" "http://localhost:3000/api/products?limit=1")
PRODUCT_ID=$(echo "$PRODUCT_QUERY" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

CUSTOMER_QUERY=$(curl -s -H "Authorization: Bearer $TOKEN" "http://localhost:3000/api/customers?limit=1")
CUSTOMER_ID=$(echo "$CUSTOMER_QUERY" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$PRODUCT_ID" ] || [ -z "$CUSTOMER_ID" ]; then
  echo "Warning: Could not fetch test product or customer"
fi

echo ""
echo "========================================="
echo "Test Suite: $(date)"
echo "========================================="
echo ""

# ========================================
# CREATE Tests
# ========================================
echo ">>> CREATE Tests"

# Test 1: Create sale with cash payment
SALE_DATA=$(cat <<EOF
{
  "items": [
    {
      "productId": "$PRODUCT_ID",
      "quantity": 2,
      "unitPrice": 100
    }
  ],
  "customerId": "$CUSTOMER_ID",
  "sellerId": "$SELLER_ID",
  "paymentMethod": "CASH",
  "paidAmount": 200,
  "discountAmount": 0,
  "taxAmount": 0,
  "needsDelivery": false,
  "notes": "Test sale cash"
}
EOF
)
test_endpoint "Create sale (CASH)" "POST" "" "$SALE_DATA" "201"

# Test 2: Create sale with deferred payment
DEFERRED_SALE_DATA=$(cat <<EOF
{
  "items": [
    {
      "productId": "$PRODUCT_ID",
      "quantity": 1,
      "unitPrice": 150
    }
  ],
  "customerId": "$CUSTOMER_ID",
  "sellerId": "$SELLER_ID",
  "paymentMethod": "DEFERRED",
  "paidAmount": 0,
  "discountAmount": 0,
  "taxAmount": 0,
  "needsDelivery": false,
  "notes": "Test sale deferred"
}
EOF
)
test_endpoint "Create sale (DEFERRED)" "POST" "" "$DEFERRED_SALE_DATA" "201"
DEFERRED_SALE_ID="$SALE_ID"

# Test 3: Create sale with invalid items (missing)
INVALID_SALE=$(cat <<EOF
{
  "items": [],
  "sellerId": "$SELLER_ID",
  "paymentMethod": "CASH",
  "paidAmount": 0
}
EOF
)
test_endpoint "Create sale (invalid items)" "POST" "" "$INVALID_SALE" "400"

# Test 4: Create sale with no product ID
NO_PRODUCT_SALE=$(cat <<EOF
{
  "items": [
    {
      "productId": "",
      "quantity": 1,
      "unitPrice": 100
    }
  ],
  "sellerId": "$SELLER_ID",
  "paymentMethod": "CASH",
  "paidAmount": 100
}
EOF
)
test_endpoint "Create sale (invalid product)" "POST" "" "$NO_PRODUCT_SALE" "400"

# Test 5: Create quick sale (no customer)
QUICK_SALE=$(cat <<EOF
{
  "items": [
    {
      "productId": "$PRODUCT_ID",
      "quantity": 1,
      "unitPrice": 75
    }
  ],
  "sellerId": "$SELLER_ID",
  "paymentMethod": "CASH",
  "paidAmount": 75,
  "needsDelivery": false,
  "notes": "Quick sale"
}
EOF
)
test_endpoint "Create quick sale (no customer)" "POST" "" "$QUICK_SALE" "201"
QUICK_SALE_ID="$SALE_ID"

echo ""

# ========================================
# GET Tests
# ========================================
echo ">>> GET Tests"

# Test 6: Get all sales with pagination
test_endpoint "Get all sales" "GET" "?page=1&limit=10" "" "200"

# Test 7: Get sale by ID
if [ ! -z "$SALE_ID" ]; then
  test_endpoint "Get sale by ID" "GET" "/$SALE_ID" "" "200"
fi

# Test 8: Get non-existent sale
test_endpoint "Get non-existent sale" "GET" "/00000000-0000-0000-0000-000000000000" "" "404"

# Test 9: Search sales
test_endpoint "Search sales by invoice" "GET" "/search?q=INV&limit=10" "" "200"

# Test 10: Get sales by customer
if [ ! -z "$CUSTOMER_ID" ]; then
  test_endpoint "Get sales by customer" "GET" "/by-customer/$CUSTOMER_ID?page=1&limit=10" "" "200"
fi

# Test 11: Get sales by status
test_endpoint "Get sales by status (COMPLETED)" "GET" "/by-status/COMPLETED?page=1&limit=10" "" "200"

# Test 12: Get sales with pending payment
test_endpoint "Get pending payment sales" "GET" "/pending-payment?page=1&limit=10" "" "200"

# Test 13: Get sales by date range
YESTERDAY=$(date -d "yesterday" -u +"%Y-%m-%dT%H:%M:%S.000Z")
TOMORROW=$(date -d "tomorrow" -u +"%Y-%m-%dT%H:%M:%S.000Z")
test_endpoint "Get sales by date range" "GET" "/by-date-range?startDate=$YESTERDAY&endDate=$TOMORROW&page=1&limit=10" "" "200"

# Test 14: Get statistics
test_endpoint "Get sales statistics" "GET" "/statistics" "" "200"

# Test 15: Get daily stats
TODAY=$(date -u +"%Y-%m-%dT%H:%M:%S.000Z")
test_endpoint "Get daily stats" "GET" "/daily-stats?date=$TODAY" "" "200"

echo ""

# ========================================
# UPDATE Tests
# ========================================
echo ">>> UPDATE Tests"

if [ ! -z "$SALE_ID" ]; then
  # Test 16: Update sale notes
  UPDATE_DATA=$(cat <<EOF
{
  "notes": "Updated notes for sale"
}
EOF
)
  test_endpoint "Update sale notes" "PUT" "/$SALE_ID" "$UPDATE_DATA" "200"
fi

# Test 17: Update non-existent sale
UPDATE_DATA=$(cat <<EOF
{
  "notes": "Test notes"
}
EOF
)
test_endpoint "Update non-existent sale" "PUT" "/00000000-0000-0000-0000-000000000000" "$UPDATE_DATA" "404"

echo ""

# ========================================
# PAYMENT Tests
# ========================================
echo ">>> PAYMENT Tests"

if [ ! -z "$DEFERRED_SALE_ID" ]; then
  # Test 18: Record payment
  PAYMENT_DATA=$(cat <<EOF
{
  "amount": 50,
  "paymentMethod": "CASH",
  "notes": "Partial payment"
}
EOF
)
  test_endpoint "Record payment (partial)" "POST" "/$DEFERRED_SALE_ID/record-payment" "$PAYMENT_DATA" "200"

  # Test 19: Get sale balance
  test_endpoint "Get sale balance" "GET" "/$DEFERRED_SALE_ID/balance" "" "200"
fi

# Test 20: Record payment on non-existent sale
PAYMENT_DATA=$(cat <<EOF
{
  "amount": 50,
  "paymentMethod": "CASH"
}
EOF
)
test_endpoint "Record payment (non-existent)" "POST" "/00000000-0000-0000-0000-000000000000/record-payment" "$PAYMENT_DATA" "404"

echo ""

# ========================================
# DELETE/CANCEL Tests
# ========================================
echo ">>> CANCEL Tests"

if [ ! -z "$QUICK_SALE_ID" ]; then
  # Test 21: Cancel sale
  test_endpoint "Cancel sale" "POST" "/$QUICK_SALE_ID/cancel" "" "200"
fi

# Test 22: Cancel non-existent sale
test_endpoint "Cancel non-existent sale" "POST" "/00000000-0000-0000-0000-000000000000/cancel" "" "404"

echo ""
echo "========================================="
echo "Test Summary"
echo "========================================="
echo "Total Tests: $TOTAL"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo "Success Rate: $(( PASSED * 100 / TOTAL ))%"
echo "========================================="

if [ $FAILED -eq 0 ]; then
  echo -e "Result: ${GREEN}ALL TESTS PASSED${NC}"
  exit 0
else
  echo -e "Result: ${RED}SOME TESTS FAILED${NC}"
  exit 1
fi
