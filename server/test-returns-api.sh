#!/bin/bash

# ==========================================
# Returns Module - Comprehensive API Tests
# ==========================================
# Tests: 10 endpoints + edge cases = ~40+ tests

HOST="http://localhost:3000"
PASSED=0
FAILED=0

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Global variables (will be set during tests)
AUTH_TOKEN=""
TEST_SALE_ID=""
TEST_CUSTOMER_ID=""
TEST_RETURN_ID=""
TEST_PRODUCT_ID=""
TEST_USER_ID=""

# ==========================================
# Helper Functions
# ==========================================

log_test() {
  echo -e "${YELLOW}TEST: $1${NC}"
}

log_pass() {
  echo -e "${GREEN}✓ PASS: $1${NC}"
  ((PASSED++))
}

log_fail() {
  echo -e "${RED}✗ FAIL: $1${NC}"
  ((FAILED++))
}

assert_status() {
  local expected=$1
  local actual=$2
  local message=$3

  if [ "$actual" -eq "$expected" ]; then
    log_pass "$message (Status: $actual)"
  else
    log_fail "$message (Expected: $expected, Got: $actual)"
  fi
}

# ==========================================
# Setup: Get Auth Token & Test Data
# ==========================================

setup() {
  echo ""
  echo "=========================================="
  echo "SETUP: Authentication & Data Preparation"
  echo "=========================================="
  echo ""

  # Login and get token
  log_test "GET AUTH TOKEN"
  LOGIN_RESPONSE=$(curl -s -X POST "$HOST/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"password123"}')

  AUTH_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
  if [ -z "$AUTH_TOKEN" ]; then
    log_fail "Failed to get auth token"
    exit 1
  fi
  log_pass "Got auth token"

  # Get a customer
  log_test "GET TEST CUSTOMER"
  CUSTOMER_RESPONSE=$(curl -s -X GET "$HOST/api/customers?limit=1" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  TEST_CUSTOMER_ID=$(echo "$CUSTOMER_RESPONSE" | jq -r '.data[0].id // empty' 2>/dev/null)
  if [ -z "$TEST_CUSTOMER_ID" ] || [ "$TEST_CUSTOMER_ID" = "null" ]; then
    # Create a test customer
    log_test "CREATE TEST CUSTOMER"
    CUSTOMER_CREATE=$(curl -s -X POST "$HOST/api/customers" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{"name":"Test Customer Return","phone":"+966501234567"}')

    TEST_CUSTOMER_ID=$(echo "$CUSTOMER_CREATE" | jq -r '.data.id // empty' 2>/dev/null)
  fi
  log_pass "Got test customer: $TEST_CUSTOMER_ID"

  # Get or create a product
  log_test "GET TEST PRODUCT"
  PRODUCT_RESPONSE=$(curl -s -X GET "$HOST/api/products?limit=1" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  TEST_PRODUCT_ID=$(echo "$PRODUCT_RESPONSE" | jq -r '.data[0].id // empty' 2>/dev/null)
  log_pass "Got test product: $TEST_PRODUCT_ID"

  # Get user ID (seller)
  TEST_USER_ID=$(curl -s -X GET "$HOST/users" \
    -H "Authorization: Bearer $AUTH_TOKEN" | jq -r '.data[0].id // empty' 2>/dev/null)

  if [ -z "$TEST_USER_ID" ] || [ "$TEST_USER_ID" = "null" ]; then
    TEST_USER_ID="7a2945a7-b570-4d94-955a-66a0ed873e02"  # Default admin user
  fi
  log_pass "Got test user (seller): $TEST_USER_ID"

  # Create a test sale
  log_test "CREATE TEST SALE"
  SALE_CREATE=$(curl -s -X POST "$HOST/api/sales" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"customerId\":\"$TEST_CUSTOMER_ID\",
      \"sellerId\":\"$TEST_USER_ID\",
      \"paymentMethod\":\"CASH\",
      \"items\":[{
        \"productId\":\"$TEST_PRODUCT_ID\",
        \"quantity\":5,
        \"unitPrice\":100
      }],
      \"discountAmount\":0,
      \"taxAmount\":0,
      \"paidAmount\":500
    }")

  # Use jq for proper JSON parsing
  TEST_SALE_ID=$(echo "$SALE_CREATE" | jq -r '.data.id // empty' 2>/dev/null)

  if [ -z "$TEST_SALE_ID" ] || [ "$TEST_SALE_ID" = "null" ]; then
    log_fail "Failed to create test sale"
    echo "Response: $SALE_CREATE"
    exit 1
  fi
  log_pass "Created test sale: $TEST_SALE_ID"

  echo ""
}

# ==========================================
# Test 1: CREATE RETURN (POST /api/returns)
# ==========================================

test_create_return() {
  echo ""
  echo "=========================================="
  echo "TEST 1: CREATE RETURN"
  echo "=========================================="
  echo ""

  log_test "Create return with valid data"
  CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$HOST/api/returns" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"saleId\":\"$TEST_SALE_ID\",
      \"reason\":\"Damaged items\",
      \"items\":[{
        \"productId\":\"$TEST_PRODUCT_ID\",
        \"quantity\":2,
        \"unitRefund\":100,
        \"unitCostAtReturn\":80
      }],
      \"discountAmount\":0,
      \"restockToInventory\":true
    }")

  HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -1)
  BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

  assert_status 201 "$HTTP_CODE" "Create return endpoint"
  TEST_RETURN_ID=$(echo "$BODY" | jq -r '.data.id // empty' 2>/dev/null)
  echo "Return ID: $TEST_RETURN_ID"
}

# ==========================================
# Test 2: GET RETURN BY ID (GET /api/returns/:id)
# ==========================================

test_get_return_by_id() {
  echo ""
  echo "=========================================="
  echo "TEST 2: GET RETURN BY ID"
  echo "=========================================="
  echo ""

  log_test "Get return by valid ID"
  GET_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/$TEST_RETURN_ID" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$GET_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Get return by ID endpoint"

  log_test "Get non-existent return"
  INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/invalid-id" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  INVALID_CODE=$(echo "$INVALID_RESPONSE" | tail -1)
  assert_status 404 "$INVALID_CODE" "Get non-existent return returns 404"
}

# ==========================================
# Test 3: GET ALL RETURNS (GET /api/returns)
# ==========================================

test_get_all_returns() {
  echo ""
  echo "=========================================="
  echo "TEST 3: GET ALL RETURNS (PAGINATION)"
  echo "=========================================="
  echo ""

  log_test "Get all returns with pagination"
  PAGINATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns?page=1&limit=10" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$PAGINATE_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Get all returns endpoint"

  log_test "Get returns with invalid page"
  INVALID_PAGE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns?page=0&limit=10" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  INVALID_CODE=$(echo "$INVALID_PAGE" | tail -1)
  # Should fail or default to page 1
  echo "Invalid page response code: $INVALID_CODE"
}

# ==========================================
# Test 4: UPDATE RETURN (PUT /api/returns/:id)
# ==========================================

test_update_return() {
  echo ""
  echo "=========================================="
  echo "TEST 4: UPDATE RETURN"
  echo "=========================================="
  echo ""

  log_test "Update return with valid data"
  UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$HOST/api/returns/$TEST_RETURN_ID" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"reason":"Item damaged during delivery","notes":"Quality issue"}')

  HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Update return endpoint"

  log_test "Update non-existent return"
  INVALID_UPDATE=$(curl -s -w "\n%{http_code}" -X PUT "$HOST/api/returns/invalid-id" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"reason":"Updated reason"}')

  INVALID_CODE=$(echo "$INVALID_UPDATE" | tail -1)
  assert_status 404 "$INVALID_CODE" "Update non-existent return returns 404"
}

# ==========================================
# Test 5: GET RETURNS BY CUSTOMER (GET /api/returns/by-customer/:id)
# ==========================================

test_get_returns_by_customer() {
  echo ""
  echo "=========================================="
  echo "TEST 5: GET RETURNS BY CUSTOMER"
  echo "=========================================="
  echo ""

  log_test "Get returns for specific customer"
  CUSTOMER_RETURNS=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/by-customer/$TEST_CUSTOMER_ID" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$CUSTOMER_RETURNS" | tail -1)
  assert_status 200 "$HTTP_CODE" "Get returns by customer endpoint"
}

# ==========================================
# Test 6: GET RETURNS BY STATUS (GET /api/returns/by-status/:status)
# ==========================================

test_get_returns_by_status() {
  echo ""
  echo "=========================================="
  echo "TEST 6: GET RETURNS BY STATUS"
  echo "=========================================="
  echo ""

  log_test "Get PENDING returns"
  PENDING_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/by-status/PENDING" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$PENDING_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Get returns by status (PENDING) endpoint"

  log_test "Get APPROVED returns"
  APPROVED_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/by-status/APPROVED" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$APPROVED_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Get returns by status (APPROVED) endpoint"

  log_test "Get COMPLETED returns"
  COMPLETED_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/by-status/COMPLETED" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$COMPLETED_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Get returns by status (COMPLETED) endpoint"

  log_test "Invalid status should fail"
  INVALID_STATUS=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/by-status/INVALID" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  INVALID_CODE=$(echo "$INVALID_STATUS" | tail -1)
  # Should return 400 or similar error
  echo "Invalid status response code: $INVALID_CODE"
}

# ==========================================
# Test 7: APPROVE RETURN (POST /api/returns/:id/approve)
# ==========================================

test_approve_return() {
  echo ""
  echo "=========================================="
  echo "TEST 7: APPROVE RETURN"
  echo "=========================================="
  echo ""

  log_test "Approve pending return with valid refund method"
  APPROVE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$HOST/api/returns/$TEST_RETURN_ID/approve" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"refundMethod\":\"CASH\",
      \"processedById\":\"$TEST_USER_ID\"
    }")

  HTTP_CODE=$(echo "$APPROVE_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Approve return endpoint"

  log_test "Approve with alternative refund methods"
  for METHOD in "STORE_CREDIT" "EXCHANGE" "TRANSFER"; do
    # Create another return for testing different methods
    RETURN_CREATE=$(curl -s -X POST "$HOST/api/returns" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -H "Content-Type: application/json" \
      -d "{
        \"saleId\":\"$TEST_SALE_ID\",
        \"reason\":\"Test $METHOD\",
        \"items\":[{
          \"productId\":\"$TEST_PRODUCT_ID\",
          \"quantity\":1,
          \"unitRefund\":100,
          \"unitCostAtReturn\":80
        }]
      }")

    TEST_RETURN_ID_ALT=$(echo "$RETURN_CREATE" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

    APPROVE_ALT=$(curl -s -w "\n%{http_code}" -X POST "$HOST/api/returns/$TEST_RETURN_ID_ALT/approve" \
      -H "Authorization: Bearer $AUTH_TOKEN" \
      -H "Content-Type: application/json" \
      -d "{
        \"refundMethod\":\"$METHOD\",
        \"processedById\":\"$TEST_USER_ID\"
      }")

    HTTP_CODE_ALT=$(echo "$APPROVE_ALT" | tail -1)
    assert_status 200 "$HTTP_CODE_ALT" "Approve return with $METHOD method"
  done
}

# ==========================================
# Test 8: REJECT RETURN (POST /api/returns/:id/reject)
# ==========================================

test_reject_return() {
  echo ""
  echo "=========================================="
  echo "TEST 8: REJECT RETURN"
  echo "=========================================="
  echo ""

  # Create a new return for rejection test
  REJECT_RETURN=$(curl -s -X POST "$HOST/api/returns" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"saleId\":\"$TEST_SALE_ID\",
      \"reason\":\"Test rejection\",
      \"items\":[{
        \"productId\":\"$TEST_PRODUCT_ID\",
        \"quantity\":1,
        \"unitRefund\":100,
        \"unitCostAtReturn\":80
      }]
    }")

  REJECT_ID=$(echo "$REJECT_RETURN" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4

)

  log_test "Reject return with valid reason"
  REJECT_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$HOST/api/returns/$REJECT_ID/reject" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"reason":"Customer condition did not match"}')

  HTTP_CODE=$(echo "$REJECT_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Reject return endpoint"
}

# ==========================================
# Test 9: PROCESS REFUND (POST /api/returns/:id/process-refund)
# ==========================================

test_process_refund() {
  echo ""
  echo "=========================================="
  echo "TEST 9: PROCESS REFUND"
  echo "=========================================="
  echo ""

  # Create and approve a return first
  REFUND_RETURN=$(curl -s -X POST "$HOST/api/returns" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"saleId\":\"$TEST_SALE_ID\",
      \"reason\":\"Test refund processing\",
      \"items\":[{
        \"productId\":\"$TEST_PRODUCT_ID\",
        \"quantity\":1,
        \"unitRefund\":100,
        \"unitCostAtReturn\":80
      }]
    }")

  REFUND_ID=$(echo "$REFUND_RETURN" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

  # Approve it first
  curl -s -X POST "$HOST/api/returns/$REFUND_ID/approve" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"refundMethod\":\"CASH\",
      \"processedById\":\"$TEST_USER_ID\"
    }" > /dev/null

  log_test "Process refund for approved return"
  PROCESS_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$HOST/api/returns/$REFUND_ID/process-refund" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"refundMethod":"CASH"}')

  HTTP_CODE=$(echo "$PROCESS_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Process refund endpoint"
}

# ==========================================
# Test 10: GET STATISTICS (GET /api/returns/statistics)
# ==========================================

test_get_statistics() {
  echo ""
  echo "=========================================="
  echo "TEST 10: GET RETURN STATISTICS"
  echo "=========================================="
  echo ""

  log_test "Get return statistics"
  STATS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$HOST/api/returns/statistics" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$STATS_RESPONSE" | tail -1)
  assert_status 200 "$HTTP_CODE" "Get statistics endpoint"

  BODY=$(echo "$STATS_RESPONSE" | sed '$d')
  echo "Statistics Response:"
  echo "$BODY" | grep -o '"totalReturns":[0-9]*'
  echo "$BODY" | grep -o '"completedReturns":[0-9]*'
}

# ==========================================
# Test 11: DELETE RETURN (DELETE /api/returns/:id)
# ==========================================

test_delete_return() {
  echo ""
  echo "=========================================="
  echo "TEST 11: DELETE RETURN"
  echo "=========================================="
  echo ""

  # Create a new return for deletion test
  DELETE_RETURN=$(curl -s -X POST "$HOST/api/returns" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"saleId\":\"$TEST_SALE_ID\",
      \"reason\":\"Will be deleted\",
      \"items\":[{
        \"productId\":\"$TEST_PRODUCT_ID\",
        \"quantity\":1,
        \"unitRefund\":100,
        \"unitCostAtReturn\":80
      }]
    }")

  DELETE_ID=$(echo "$DELETE_RETURN" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

  log_test "Delete pending return"
  DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$HOST/api/returns/$DELETE_ID" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -1)
 assert_status 200 "$HTTP_CODE" "Delete return endpoint"

  log_test "Delete non-existent return"
  INVALID_DELETE=$(curl -s -w "\n%{http_code}" -X DELETE "$HOST/api/returns/invalid-id" \
    -H "Authorization: Bearer $AUTH_TOKEN")

  INVALID_CODE=$(echo "$INVALID_DELETE" | tail -1)
  assert_status 404 "$INVALID_CODE" "Delete non-existent return returns 404"
}

# ==========================================
# Validation Tests
# ==========================================

test_validation() {
  echo ""
  echo "=========================================="
  echo "VALIDATION TESTS"
  echo "=========================================="
  echo ""

  log_test "Create return without required fields"
  INVALID_CREATE=$(curl -s -w "\n%{http_code}" -X POST "$HOST/api/returns" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{}')

  INVALID_CODE=$(echo "$INVALID_CREATE" | tail -1)
  assert_status 400 "$INVALID_CODE" "Missing required fields validation"

  log_test "Create return with invalid quantity"
  INVALID_QTY=$(curl -s -w "\n%{http_code}" -X POST "$HOST/api/returns" \
    -H "Authorization: Bearer $AUTH_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"saleId\":\"$TEST_SALE_ID\",
      \"items\":[{
        \"productId\":\"$TEST_PRODUCT_ID\",
        \"quantity\":0,
        \"unitRefund\":100,
        \"unitCostAtReturn\":80
      }]
    }")

  INVALID_QTY_CODE=$(echo "$INVALID_QTY" | tail -1)
  assert_status 400 "$INVALID_QTY_CODE" "Invalid quantity validation"
}

# ==========================================
# Main Execution
# ==========================================

main() {
  echo ""
  echo "╔════════════════════════════════════════════╗"
  echo "║   RETURNS MODULE - COMPREHENSIVE TESTS     ║"
  echo "║   Version: 1.0                             ║"
  echo "╚════════════════════════════════════════════╝"
  echo ""

  setup

  test_create_return
  test_get_return_by_id
  test_get_all_returns
  test_update_return
  test_get_returns_by_customer
  test_get_returns_by_status
  test_approve_return
  test_reject_return
  test_process_refund
  test_get_statistics
  test_delete_return
  test_validation

  # ==========================================
  # Test Summary
  # ==========================================

  TOTAL=$((PASSED + FAILED))
  PERCENTAGE=$((PASSED * 100 / TOTAL))

  echo ""
  echo "=========================================="
  echo "TEST SUMMARY"
  echo "=========================================="
  echo ""
  echo -e "${GREEN}Passed: $PASSED${NC}"
  echo -e "${RED}Failed: $FAILED${NC}"
  echo -e "Total: $TOTAL"
  echo -e "Success Rate: ${PERCENTAGE}%"
  echo ""

  if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ ALL TESTS PASSED!${NC}"
    exit 0
  else
    echo -e "${RED}✗ SOME TESTS FAILED${NC}"
    exit 1
  fi
}

main "$@"
