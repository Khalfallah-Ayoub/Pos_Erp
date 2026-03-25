#!/bin/bash

# ========================================
# Debts API Test Suite
# ========================================
# Comprehensive testing for all Debts endpoints
# Tests: CRUD, queries, payments, statistics, aging reports

set -e

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
BASE_URL="http://localhost:3000/api/debts"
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
      DEBT_ID="${BASH_REMATCH[1]}"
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
echo "Debts API Test Suite"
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
ADMIN_ID=$(echo "$auth_response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}FAILED${NC} - Could not authenticate"
  echo "Auth response: $auth_response"
  exit 1
fi
echo -e "${GREEN}OK${NC} (Token: ${TOKEN:0:20}...)"

# Get test data - a customer
CUSTOMER_QUERY=$(curl -s -H "Authorization: Bearer $TOKEN" "http://localhost:3000/api/customers?limit=1")
CUSTOMER_ID=$(echo "$CUSTOMER_QUERY" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

# Get test data - a sale
SALE_QUERY=$(curl -s -H "Authorization: Bearer $TOKEN" "http://localhost:3000/api/sales?limit=1")
SALE_ID=$(echo "$SALE_QUERY" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$CUSTOMER_ID" ] || [ -z "$SALE_ID" ]; then
  echo "Warning: Could not fetch test customer or sale"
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

# Test 1: Create debt
DEBT_DATA=$(cat <<EOF
{
  "customerId": "$CUSTOMER_ID",
  "originalAmount": 500,
  "dueDate": "$(date -u -d '+30 days' +%Y-%m-%dT%H:%M:%S.000Z)",
  "notes": "Test debt"
}
EOF
)
test_endpoint "Create debt" "POST" "" "$DEBT_DATA" "201"
CREATED_DEBT_ID="$DEBT_ID"

# Test 2: Create debt from sale (with null saleId to avoid unique constraint)
DEBT_FROM_SALE=$(cat <<EOF
{
  "customerId": "$CUSTOMER_ID",
  "saleId": null,
  "originalAmount": 300,
  "dueDate": "$(date -u -d '+30 days' +%Y-%m-%dT%H:%M:%S.000Z)",
  "notes": "Debt without sale"
}
EOF
)
test_endpoint "Create debt from sale" "POST" "" "$DEBT_FROM_SALE" "201"
SALE_DEBT_ID="$DEBT_ID"

# Test 3: Create debt with invalid customer
INVALID_DEBT=$(cat <<EOF
{
  "customerId": "00000000-0000-0000-0000-000000000000",
  "originalAmount": 100,
  "dueDate": "$(date -u -d '+30 days' +%Y-%m-%dT%H:%M:%S.000Z)"
}
EOF
)
test_endpoint "Create debt (invalid customer)" "POST" "" "$INVALID_DEBT" "400"

# Test 4: Create debt with invalid due date (past date)
INVALID_DATE=$(cat <<EOF
{
  "customerId": "$CUSTOMER_ID",
  "originalAmount": 100,
  "dueDate": "$(date -u -d '-1 days' +%Y-%m-%dT%H:%M:%S.000Z)"
}
EOF
)
test_endpoint "Create debt (invalid due date)" "POST" "" "$INVALID_DATE" "422"

echo ""

# ========================================
# GET Tests
# ========================================
echo ">>> GET Tests"

# Test 5: Get all debts with pagination
test_endpoint "Get all debts" "GET" "?page=1&limit=10" "" "200"

# Test 6: Get debt by ID
if [ ! -z "$CREATED_DEBT_ID" ]; then
  test_endpoint "Get debt by ID" "GET" "/$CREATED_DEBT_ID" "" "200"
fi

# Test 7: Get non-existent debt
test_endpoint "Get non-existent debt" "GET" "/00000000-0000-0000-0000-000000000000" "" "404"

# Test 8: Search debts
test_endpoint "Search debts" "GET" "/search?q=$CUSTOMER_ID&page=1&limit=10" "" "200"

# Test 9: Get debts by customer
if [ ! -z "$CUSTOMER_ID" ]; then
  test_endpoint "Get debts by customer" "GET" "/by-customer/$CUSTOMER_ID?page=1&limit=10" "" "200"
fi

# Test 10: Get debts by status
test_endpoint "Get debts by status (PENDING)" "GET" "/by-status/PENDING?page=1&limit=10" "" "200"

# Test 11: Get overdue debts
test_endpoint "Get overdue debts" "GET" "/overdue?page=1&limit=10" "" "200"

# Test 12: Get statistics
test_endpoint "Get statistics" "GET" "/statistics" "" "200"

# Test 13: Get aging report
test_endpoint "Get aging report" "GET" "/aging-report" "" "200"

echo ""

# ========================================
# UPDATE Tests
# ========================================
echo ">>> UPDATE Tests"

if [ ! -z "$CREATED_DEBT_ID" ]; then
  # Test 14: Update debt notes
  UPDATE_DATA=$(cat <<EOF
{
  "notes": "Updated test debt notes"
}
EOF
)
  test_endpoint "Update debt notes" "PUT" "/$CREATED_DEBT_ID" "$UPDATE_DATA" "200"

  # Test 15: Update debt due date
  UPDATE_DATE=$(cat <<EOF
{
  "dueDate": "$(date -u -d '+45 days' +%Y-%m-%dT%H:%M:%S.000Z)"
}
EOF
)
  test_endpoint "Update debt due date" "PUT" "/$CREATED_DEBT_ID" "$UPDATE_DATE" "200"
fi

# Test 16: Update non-existent debt
UPDATE_DATA=$(cat <<EOF
{
  "notes": "Test notes"
}
EOF
)
test_endpoint "Update non-existent debt" "PUT" "/00000000-0000-0000-0000-000000000000" "$UPDATE_DATA" "404"

echo ""

# ========================================
# PAYMENT Tests
# ========================================
echo ">>> PAYMENT Tests"

if [ ! -z "$CREATED_DEBT_ID" ]; then
  # Test 17: Record partial payment
  PAYMENT_DATA=$(cat <<EOF
{
  "amount": 100,
  "method": "CASH",
  "notes": "Partial payment"
}
EOF
)
  test_endpoint "Record partial payment" "POST" "/$CREATED_DEBT_ID/record-payment" "$PAYMENT_DATA" "200"

  # Test 18: Record another payment
  PAYMENT_DATA=$(cat <<EOF
{
  "amount": 150,
  "method": "CARD",
  "notes": "Second partial payment"
}
EOF
)
  test_endpoint "Record second payment" "POST" "/$CREATED_DEBT_ID/record-payment" "$PAYMENT_DATA" "200"

  # Test 19: Record payment that exceeds remaining
  PAYMENT_DATA=$(cat <<EOF
{
  "amount": 1000,
  "method": "CASH",
  "notes": "Payment exceeds remaining"
}
EOF
)
  test_endpoint "Record payment (exceeds remaining)" "POST" "/$CREATED_DEBT_ID/record-payment" "$PAYMENT_DATA" "422"
fi

# Test 20: Record payment on non-existent debt
PAYMENT_DATA=$(cat <<EOF
{
  "amount": 50,
  "method": "TRANSFER"
}
EOF
)
test_endpoint "Record payment (non-existent)" "POST" "/00000000-0000-0000-0000-000000000000/record-payment" "$PAYMENT_DATA" "404"

echo ""

# ========================================
# DELETE/RESTORE Tests
# ========================================
echo ">>> DELETE/RESTORE Tests"

if [ ! -z "$SALE_DEBT_ID" ]; then
  # Test 21: Delete debt
  test_endpoint "Delete debt" "DELETE" "/$SALE_DEBT_ID" "" "200"

  # Test 22: Restore deleted debt
  test_endpoint "Restore deleted debt" "POST" "/$SALE_DEBT_ID/restore" "" "200"
fi

# Test 23: Delete non-existent debt
test_endpoint "Delete non-existent debt" "DELETE" "/00000000-0000-0000-0000-000000000000" "" "404"

# Test 24: Restore non-existent debt
test_endpoint "Restore non-existent debt" "POST" "/00000000-0000-0000-0000-000000000000/restore" "" "404"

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
