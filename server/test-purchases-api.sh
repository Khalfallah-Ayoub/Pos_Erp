#!/bin/bash

#======================================================
# Purchase Orders API Test Suite
# Tests all endpoints for Purchase Orders module
#======================================================

set +e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Base URL
BASE_URL="http://localhost:3000"

# Counters
PASSED=0
FAILED=0
TOTAL=0

# Test results tracking
declare -a FAILED_TESTS

#======================================================
# Helper Functions
#======================================================

function print_header() {
  echo -e "\n${YELLOW}========== $1 ==========${NC}\n"
}

function print_success() {
  echo -e "${GREEN}✓ $1${NC}"
  ((PASSED++))
  ((TOTAL++))
}

function print_error() {
  echo -e "${RED}✗ $1${NC}"
  FAILED_TESTS+=("$1")
  ((FAILED++))
  ((TOTAL++))
}

function assert_http_status() {
  local status=$1
  local expected=$2
  local description=$3

  if [ "$status" == "$expected" ]; then
    print_success "$description (HTTP $status)"
  else
    print_error "$description (Expected HTTP $expected, got HTTP $status)"
  fi
}

#======================================================
# Setup Test Data
#======================================================

print_header "Setting Up Test Data"

# 1. First, authenticate and get valid JWT token
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Admin@123"
  }')

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.tokens.accessToken // empty' 2>/dev/null)

if [ -z "$TOKEN" ]; then
  print_error "Failed to authenticate - could not get access token"
  echo "Login Response: $LOGIN_RESPONSE"
  exit 1
fi

print_success "Authenticated successfully with valid JWT token"

# Get default category for products
CATEGORIES_RESPONSE=$(curl -s -X GET "$BASE_URL/api/categories" \
  -H "Authorization: Bearer $TOKEN")

CATEGORY_ID=$(echo "$CATEGORIES_RESPONSE" | jq -r '.data[0].id // "00000000-0000-0000-0000-000000000001"' 2>/dev/null)

if [ -z "$CATEGORY_ID" ]; then
  # If no categories exist, create one
  NEW_CATEGORY=$(curl -s -X POST "$BASE_URL/api/categories" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"name":"Test Category","description":"Category for testing"}')
  CATEGORY_ID=$(echo "$NEW_CATEGORY" | jq -r '.data.id // empty' 2>/dev/null)
fi

print_success "Using category ID: $CATEGORY_ID"

# Create test supplier
TIMESTAMP=$(date +%s)
SUPPLIER_RESPONSE=$(curl -s -X POST "$BASE_URL/suppliers" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Supplier '${TIMESTAMP}'",
    "phone": "+966'${TIMESTAMP: -9}'",
    "email": "supplier'${TIMESTAMP}'@test.com",
    "taxNumber": "TAX'${TIMESTAMP}'"
  }')

TEST_SUPPLIER_ID=$(echo "$SUPPLIER_RESPONSE" | jq -r '.data.id // empty' 2>/dev/null)

if [ -z "$TEST_SUPPLIER_ID" ]; then
  print_error "Failed to create test supplier"
  exit 1
fi

print_success "Created test supplier: $TEST_SUPPLIER_ID"

# Create test product
PRODUCT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "code": "TEST-PROD-'$(date +%s)'",
    "name": "Test Product",
    "categoryId": "'$CATEGORY_ID'",
    "costPrice": 100,
    "sellingPrice": 150
  }')

TEST_PRODUCT_ID=$(echo "$PRODUCT_RESPONSE" | jq -r '.data.id // empty' 2>/dev/null)

if [ -z "$TEST_PRODUCT_ID" ]; then
  print_error "Failed to create test product"
  exit 1
fi

print_success "Created test product: $TEST_PRODUCT_ID"

# Use admin user ID from login response
ADMIN_USER_ID=$(echo "$LOGIN_RESPONSE" | jq -r '.data.user.id // empty' 2>/dev/null)

#======================================================
# Purchase Orders CRUD Tests
#======================================================

print_header "Purchase Orders CRUD Operations"

# Test 1: Create Purchase Order
echo "Test 1: Create Purchase Order..."
CREATE_PO_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "orderNumber": "PO-'$(date +%s)'",
    "supplierId": "'$TEST_SUPPLIER_ID'",
    "items": [
      {
        "productId": "'$TEST_PRODUCT_ID'",
        "quantity": 10,
        "unitCost": 100
      }
    ],
    "discountAmount": 50,
    "taxAmount": 50,
    "notes": "Test purchase order"
  }')

HTTP_STATUS=$(echo "$CREATE_PO_RESPONSE" | tail -1)
RESPONSE_BODY=$(echo "$CREATE_PO_RESPONSE" | sed '$d')
TEST_PO_ID=$(echo "$RESPONSE_BODY" | jq -r '.data.id // empty' 2>/dev/null)

assert_http_status "$HTTP_STATUS" "201" "Create Purchase Order"

if [ -z "$TEST_PO_ID" ]; then
  print_error "Failed to extract PO ID from response"
  echo "Response: $RESPONSE_BODY"
  exit 1
fi

echo "Created PO: $TEST_PO_ID"

# Test 2: Get All Purchase Orders
echo "Test 2: Get All Purchase Orders..."
GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$GET_ALL_RESPONSE" | tail -1)
RESPONSE_BODY=$(echo "$GET_ALL_RESPONSE" | sed '$d')

assert_http_status "$HTTP_STATUS" "200" "Get All Purchase Orders"

# Test 3: Get Purchase Order by ID
echo "Test 3: Get Purchase Order by ID..."
GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/$TEST_PO_ID" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$GET_BY_ID_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Purchase Order by ID"

# Test 4: Update Purchase Order
echo "Test 4: Update Purchase Order..."
UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/api/purchases/$TEST_PO_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "notes": "Updated test purchase order"
  }')

HTTP_STATUS=$(echo "$UPDATE_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Update Purchase Order"

#======================================================
# Items Management Tests
#======================================================

print_header "Items Management"

# Test 5: Get Items
echo "Test 5: Get Purchase Order Items..."
GET_ITEMS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/$TEST_PO_ID/items" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$GET_ITEMS_RESPONSE" | tail -1)
RESPONSE_BODY=$(echo "$GET_ITEMS_RESPONSE" | sed '$d')
TEST_ITEM_ID=$(echo "$RESPONSE_BODY" | jq -r '.[0].id // empty' 2>/dev/null)

assert_http_status "$HTTP_STATUS" "200" "Get Purchase Order Items"

# Test 6: Add Item
echo "Test 6: Add Item to Purchase Order..."

# First, create a second test product
PRODUCT_RESPONSE2=$(curl -s -X POST "$BASE_URL/api/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "code": "TEST-PROD-2-'$(date +%s)'",
    "name": "Test Product 2",
    "categoryId": "'$CATEGORY_ID'",
    "costPrice": 200,
    "sellingPrice": 300
  }')

TEST_PRODUCT_ID2=$(echo "$PRODUCT_RESPONSE2" | jq -r '.data.id // empty' 2>/dev/null)

if [ -z "$TEST_PRODUCT_ID2" ]; then
  print_error "Failed to create second test product"
else
  ADD_ITEM_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases/$TEST_PO_ID/items" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
      "productId": "'$TEST_PRODUCT_ID2'",
      "quantity": 5,
      "unitCost": 200
    }')

  HTTP_STATUS=$(echo "$ADD_ITEM_RESPONSE" | tail -1)

  assert_http_status "$HTTP_STATUS" "201" "Add Item to Purchase Order"
fi

#======================================================
# Status Transitions Tests
#======================================================

print_header "Status Transitions"

# Test 7: Order Purchase Order (with approval)
echo "Test 7: Order Purchase Order (with approval)..."
ORDER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases/$TEST_PO_ID/order" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "approvedById": "'$ADMIN_USER_ID'"
  }')

HTTP_STATUS=$(echo "$ORDER_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Order Purchase Order (with approval)"

# Test 8: Order Purchase Order (simple order without approval - new PO)
echo "Test 8: Order Purchase Order (simple transition)..."

# Create another PO for testing simple order endpoint
ORDER_TEST_PO=$(curl -s -X POST "$BASE_URL/api/purchases" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "orderNumber": "PO-ORDER-TEST-'$(date +%s)'",
    "supplierId": "'$TEST_SUPPLIER_ID'",
    "items": [
      {
        "productId": "'$TEST_PRODUCT_ID'",
        "quantity": 3,
        "unitCost": 150
      }
    ]
  }')

ORDER_TEST_PO_ID=$(echo "$ORDER_TEST_PO" | jq -r '.data.id // empty' 2>/dev/null)

if [ ! -z "$ORDER_TEST_PO_ID" ]; then
  # Call order without approvedById (simple DRAFT -> ORDERED transition)
  SIMPLE_ORDER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases/$ORDER_TEST_PO_ID/order" \
    -H "Authorization: Bearer $TOKEN")

  HTTP_STATUS=$(echo "$SIMPLE_ORDER_RESPONSE" | tail -1)
  assert_http_status "$HTTP_STATUS" "200" "Order Purchase Order (simple transition)"
fi

#======================================================
# Payments Tests
#======================================================

print_header "Payments Management"

# Test 9: Record Payment
echo "Test 9: Record Payment..."
PAYMENT_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases/$TEST_PO_ID/payments" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "amount": 500,
    "method": "CASH",
    "reference": "REF-001",
    "notes": "Test payment"
  }')

HTTP_STATUS=$(echo "$PAYMENT_RESPONSE" | tail -1)
RESPONSE_BODY=$(echo "$PAYMENT_RESPONSE" | sed '$d')
TEST_PAYMENT_ID=$(echo "$RESPONSE_BODY" | jq -r '.data.id // empty' 2>/dev/null)

assert_http_status "$HTTP_STATUS" "201" "Record Payment"

# Test 10: Get Payments
echo "Test 10: Get Purchase Order Payments..."
GET_PAYMENTS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/$TEST_PO_ID/payments" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$GET_PAYMENTS_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Purchase Order Payments"

#======================================================
# Query Tests
#======================================================

print_header "Query Operations"

# Test 11: Get by Supplier
echo "Test 11: Get Purchase Orders by Supplier..."
BY_SUPPLIER_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/supplier/$TEST_SUPPLIER_ID" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$BY_SUPPLIER_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Purchase Orders by Supplier"

# Test 12: Search
echo "Test 12: Search Purchase Orders..."
SEARCH_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/search?q=test" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$SEARCH_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Search Purchase Orders"

# Test 13: Get by Status
echo "Test 13: Get Purchase Orders by Status..."
BY_STATUS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/status/ORDERED" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$BY_STATUS_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Purchase Orders by Status"

# Test 14: Analytics
echo "Test 14: Get Analytics..."
ANALYTICS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/analytics" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$ANALYTICS_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Purchase Orders Analytics"

#======================================================
# Receive Tests
#======================================================

print_header "Receive Operations"

# Test 15: Receive Purchase Order
echo "Test 15: Receive Purchase Order..."
RECEIVE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases/$TEST_PO_ID/receive" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$RECEIVE_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Receive Purchase Order"

#======================================================
# Delete/Restore Tests (with new PO)
#======================================================

print_header "Delete/Restore Operations"

# Create another PO for deletion tests
CREATE_PO_FOR_DELETE=$(curl -s -X POST "$BASE_URL/api/purchases" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "orderNumber": "PO-DELETE-'$(date +%s)'",
    "supplierId": "'$TEST_SUPPLIER_ID'",
    "items": [
      {
        "productId": "'$TEST_PRODUCT_ID'",
        "quantity": 5,
        "unitCost": 100
      }
    ]
  }')

PO_FOR_DELETE=$(echo "$CREATE_PO_FOR_DELETE" | jq -r '.data.id // empty' 2>/dev/null)

if [ ! -z "$PO_FOR_DELETE" ]; then
  # Test 16: Delete Purchase Order
  echo "Test 16: Delete Purchase Order..."
  DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/api/purchases/$PO_FOR_DELETE" \
    -H "Authorization: Bearer $TOKEN")

  HTTP_STATUS=$(echo "$DELETE_RESPONSE" | tail -1)

  assert_http_status "$HTTP_STATUS" "200" "Delete Purchase Order"

  # Test 17: Restore Purchase Order
  echo "Test 17: Restore Purchase Order..."
  RESTORE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases/$PO_FOR_DELETE/restore" \
    -H "Authorization: Bearer $TOKEN")

  HTTP_STATUS=$(echo "$RESTORE_RESPONSE" | tail -1)

  assert_http_status "$HTTP_STATUS" "200" "Restore Purchase Order"
fi

#======================================================
# Error Handling Tests
#======================================================

print_header "Error Handling"

# Test 18: Non-existent Purchase Order
echo "Test 18: Get Non-existent Purchase Order..."
NOTFOUND_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/purchases/99999999-9999-9999-9999-999999999999" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$NOTFOUND_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "404" "Get Non-existent Purchase Order (404)"

# Test 19: Invalid Data
echo "Test 19: Create PO with Invalid Data..."
INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/purchases" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "orderNumber": "",
    "supplierId": "invalid-uuid",
    "items": []
  }')

HTTP_STATUS=$(echo "$INVALID_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "400" "Create PO with Invalid Data (400)"

#======================================================
# Test Summary
#======================================================

print_header "Test Summary"

PERCENTAGE=$((PASSED * 100 / TOTAL))

echo "Total Tests: $TOTAL"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo "Success Rate: $PERCENTAGE%"

if [ $FAILED -gt 0 ]; then
  echo -e "\n${RED}Failed Tests:${NC}"
  for test in "${FAILED_TESTS[@]}"; do
    echo -e "  ${RED}✗${NC} $test"
  done
  exit 1
else
  echo -e "\n${GREEN}All tests passed!${NC}"
  exit 0
fi
