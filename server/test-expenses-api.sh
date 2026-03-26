#!/bin/bash

#======================================================
# Expense Module API Test Suite
# Tests all endpoints for Expense module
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
  FAILED_TESTS+=(\"$1\")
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

# 1. Authenticate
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

# Get user ID
ADMIN_USER_ID=$(echo "$LOGIN_RESPONSE" | jq -r '.data.user.id // empty' 2>/dev/null)

# Create test supplier (for expense linking)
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

#======================================================
# Expense CRUD Tests
#======================================================

print_header "Expense CRUD Operations"

# Test 1: Create Expense
echo "Test 1: Create Expense..."
CREATE_EXPENSE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/expenses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "مصروف الكهرباء",
    "description": "فاتورة الكهرباء للشهر",
    "category": "ELECTRICITY",
    "amount": 500,
    "expenseDate": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'",
    "notes": "فاتورة عادية"
  }')

HTTP_STATUS=$(echo "$CREATE_EXPENSE_RESPONSE" | tail -1)
RESPONSE_BODY=$(echo "$CREATE_EXPENSE_RESPONSE" | sed '$d')
TEST_EXPENSE_ID=$(echo "$RESPONSE_BODY" | jq -r '.data.id // empty' 2>/dev/null)

assert_http_status "$HTTP_STATUS" "201" "Create Expense"

if [ -z "$TEST_EXPENSE_ID" ]; then
  print_error "Failed to extract EXPENSE ID from response"
  echo "Response: $RESPONSE_BODY"
  exit 1
fi

echo "Created Expense: $TEST_EXPENSE_ID"

# Test 2: Get All Expenses
echo "Test 2: Get All Expenses..."
GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$GET_ALL_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get All Expenses"

# Test 3: Get Expense by ID
echo "Test 3: Get Expense by ID..."
GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/$TEST_EXPENSE_ID" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$GET_BY_ID_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Expense by ID"

# Test 4: Update Expense
echo "Test 4: Update Expense..."
UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/api/expenses/$TEST_EXPENSE_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "مصروف الكهرباء - محدث",
    "notes": "تم تحديث الملاحظات"
  }')

HTTP_STATUS=$(echo "$UPDATE_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Update Expense"

#======================================================
# Expense Status Tests
#======================================================

print_header "Expense Status Transitions"

# Test 5: Mark Expense as Paid
echo "Test 5: Mark Expense as Paid..."
MARK_PAID_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/expenses/$TEST_EXPENSE_ID/mark-paid" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$MARK_PAID_RESPONSE" | tail -1)
RESPONSE_BODY=$(echo "$MARK_PAID_RESPONSE" | sed '$d')
STATUS=$(echo "$RESPONSE_BODY" | jq -r '.data.status // empty' 2>/dev/null)

assert_http_status "$HTTP_STATUS" "200" "Mark Expense as Paid"

if [ "$STATUS" != "PAID" ]; then
  print_error "Expense status is not PAID after marking paid"
fi

# Test 6: Create another expense for cancellation
echo "Test 6: Create Expense for Cancellation..."
CREATE_CANCEL_RESPONSE=$(curl -s -X POST "$BASE_URL/api/expenses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "مصروف صيانة",
    "category": "MAINTENANCE",
    "amount": 300,
    "notes": "للاختبار"
  }')

CANCEL_EXPENSE_ID=$(echo "$CREATE_CANCEL_RESPONSE" | jq -r '.data.id // empty' 2>/dev/null)

if [ ! -z "$CANCEL_EXPENSE_ID" ]; then
  # Test 7: Cancel Expense
  echo "Test 7: Cancel Expense..."
  CANCEL_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/expenses/$CANCEL_EXPENSE_ID/cancel" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"reason": "لا يوجد حاجة لهذا المصروف"}')

  HTTP_STATUS=$(echo "$CANCEL_RESPONSE" | tail -1)
  assert_http_status "$HTTP_STATUS" "200" "Cancel Expense"
fi

#======================================================
# Query Tests
#======================================================

print_header "Query Operations"

# Test 8: Get Expenses by Category
echo "Test 8: Get Expenses by Category..."
BY_CATEGORY_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/category/ELECTRICITY" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$BY_CATEGORY_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Expenses by Category"

# Test 9: Get Expenses by Status
echo "Test 9: Get Expenses by Status..."
BY_STATUS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/status/PAID" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$BY_STATUS_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Expenses by Status"

# Test 10: Search Expenses
echo "Test 10: Search Expenses..."
SEARCH_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/search?q=expense" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$SEARCH_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Search Expenses"

# Test 11: Get Expenses by Date Range
echo "Test 11: Get Expenses by Date Range..."
START_DATE=$(date -u -d "30 days ago" +%Y-%m-%dT%H:%M:%SZ)
END_DATE=$(date -u +%Y-%m-%dT%H:%M:%SZ)

DATE_RANGE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/date-range?startDate=$START_DATE&endDate=$END_DATE" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$DATE_RANGE_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Expenses by Date Range"

#======================================================
# Analytics Tests
#======================================================

print_header "Analytics Operations"

# Test 12: Get Expense Statistics
echo "Test 12: Get Expense Statistics..."
START_DATE=$(date -u -d "30 days ago" +%Y-%m-%dT%H:%M:%SZ)
END_DATE=$(date -u +%Y-%m-%dT%H:%M:%SZ)

STATS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/statistics?startDate=$START_DATE&endDate=$END_DATE" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$STATS_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "200" "Get Expense Statistics"

#======================================================
# Delete Tests
#======================================================

print_header "Delete Operations"

# Test 13: Create expense for deletion
echo "Test 13: Create Expense for Deletion..."
CREATE_DELETE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/expenses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "مصروف للحذف",
    "category": "TRANSPORT",
    "amount": 100
  }')

DELETE_EXPENSE_ID=$(echo "$CREATE_DELETE_RESPONSE" | jq -r '.data.id // empty' 2>/dev/null)

if [ ! -z "$DELETE_EXPENSE_ID" ]; then
  # Test 14: Delete Expense
  echo "Test 14: Delete Expense (Soft Delete)..."
  DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/api/expenses/$DELETE_EXPENSE_ID" \
    -H "Authorization: Bearer $TOKEN")

  HTTP_STATUS=$(echo "$DELETE_RESPONSE" | tail -1)

  assert_http_status "$HTTP_STATUS" "200" "Delete Expense (Soft Delete)"

  # Test 15: Verify Deleted Expense Not in List
  echo "Test 15: Verify Deleted Expense Not in List..."
  GET_DELETED_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/$DELETE_EXPENSE_ID" \
    -H "Authorization: Bearer $TOKEN")

  HTTP_STATUS=$(echo "$GET_DELETED_RESPONSE" | tail -1)

  assert_http_status "$HTTP_STATUS" "404" "Deleted Expense Returns 404"
fi

#======================================================
# Error Handling Tests
#======================================================

print_header "Error Handling"

# Test 16: Non-existent Expense
echo "Test 16: Get Non-existent Expense..."
NOTFOUND_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/expenses/99999999-9999-9999-9999-999999999999" \
  -H "Authorization: Bearer $TOKEN")

HTTP_STATUS=$(echo "$NOTFOUND_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "404" "Get Non-existent Expense (404)"

# Test 17: Invalid Amount
echo "Test 17: Create Expense with Invalid Amount..."
INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/expenses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "مصروف",
    "category": "RENT",
    "amount": -100
  }')

HTTP_STATUS=$(echo "$INVALID_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "400" "Create Expense with Invalid Amount (400)"

# Test 18: Missing Required Fields
echo "Test 18: Create Expense with Missing Fields..."
MISSING_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/expenses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": ""
  }')

HTTP_STATUS=$(echo "$MISSING_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "400" "Create Expense with Missing Fields (400)"

# Test 19: Try to Update Already Paid Expense
echo "Test 19: Try to Update Already Paid Expense..."
UPDATE_PAID_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/api/expenses/$TEST_EXPENSE_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "محاولة تعديل مصروف مدفوع"
  }')

HTTP_STATUS=$(echo "$UPDATE_PAID_RESPONSE" | tail -1)

assert_http_status "$HTTP_STATUS" "422" "Try to Update Already Paid Expense (422)"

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
