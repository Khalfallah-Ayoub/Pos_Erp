#!/bin/bash

# ============================================================================
# 🧪 Customers Module - Comprehensive API Tests
# ============================================================================
# Tests all 14 customer endpoints with various scenarios
# Expected: All tests should pass (PASS/FAIL)
# ============================================================================

set -e

BASE_URL="http://localhost:3000/api/customers"
PASSED=0
FAILED=0
TOTAL=0

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================================================
# Test Helper Functions
# ============================================================================

test_endpoint() {
  local test_name="$1"
  local method="$2"
  local endpoint="$3"
  local data="$4"
  local expected_status="$5"

  TOTAL=$((TOTAL + 1))

  echo -n "[$TOTAL] Testing: $test_name ... "

  # Make request
  if [ -z "$data" ]; then
    response=$(curl -s -w "\n%{http_code}" -X "$method" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      "$BASE_URL$endpoint")
  else
    response=$(curl -s -w "\n%{http_code}" -X "$method" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      -d "$data" \
      "$BASE_URL$endpoint")
  fi

  # Extract status and body
  status=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')

  # Check status
  if [ "$status" = "$expected_status" ]; then
    echo -e "${GREEN}PASS${NC} (HTTP $status)"
    PASSED=$((PASSED + 1))
  else
    echo -e "${RED}FAIL${NC} (Expected $expected_status, got $status)"
    echo "Response: $body"
    FAILED=$((FAILED + 1))
  fi
}

# ============================================================================
# Setup: Get auth token
# ============================================================================

echo "🔐 Authenticating..."
auth_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  http://localhost:3000/auth/login \
  -d '{
    "username": "admin",
    "password": "password123"
  }')

TOKEN=$(echo "$auth_response" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}❌ Authentication failed${NC}"
  echo "Response: $auth_response"
  exit 1
fi

echo -e "${GREEN}✅ Authenticated${NC} (Token: ${TOKEN:0:20}...)"
echo ""

# ============================================================================
# 📝 CREATE CUSTOMER Tests
# ============================================================================

echo -e "${YELLOW}=== CREATE CUSTOMER (POST) ===${NC}"

# Test 1: Create customer with all fields
TIMESTAMP=$(date +%s)
RANDOM_PHONE="+966501$((TIMESTAMP % 1000000000))"
test_endpoint \
  "Create customer with full details" \
  "POST" \
  "" \
  "{
    \"name\": \"أحمد محمد جديد\",
    \"phone\": \"$RANDOM_PHONE\",
    \"email\": \"ahmad_new_$TIMESTAMP@example.com\",
    \"address\": \"الرياض، شارع النيل\",
    \"latitude\": 24.7136,
    \"longitude\": 46.6753,
    \"locationNote\": \"بجانب المسجد\",
    \"creditLimit\": 10000,
    \"notes\": \"عميل VIP\"
  }" \
  "201"

# Extract customer ID for later tests
TIMESTAMP=$(date +%s)
RANDOM_PHONE2="+966502$((TIMESTAMP % 1000000000))"
customer_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"name\": \"محمد علي جديد\",
    \"phone\": \"$RANDOM_PHONE2\",
    \"email\": \"mohammad_new_$TIMESTAMP@example.com\",
    \"address\": \"جدة، شارع التحلية\",
    \"creditLimit\": 5000
  }" \
  "$BASE_URL")

CUSTOMER_ID=$(echo "$customer_response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Customer ID for later tests: $CUSTOMER_ID"

# Test 2: Create customer with minimal fields
test_endpoint \
  "Create customer with minimal fields" \
  "POST" \
  "" \
  '{
    "name": "سارة أحمد"
  }' \
  "201"

# Test 3: Create with invalid name (too short)
test_endpoint \
  "Create customer with invalid name (too short)" \
  "POST" \
  "" \
  '{
    "name": "س"
  }' \
  "400"

# Test 4: Create with invalid phone format
test_endpoint \
  "Create customer with invalid phone format" \
  "POST" \
  "" \
  '{
    "name": "عبدالله محمد",
    "phone": "123"
  }' \
  "400"

# Test 5: Create with invalid email
test_endpoint \
  "Create customer with invalid email" \
  "POST" \
  "" \
  '{
    "name": "فاطمة علي",
    "email": "not-an-email"
  }' \
  "400"

# Test 6: Duplicate phone (409 Conflict)
test_endpoint \
  "Create customer with duplicate phone" \
  "POST" \
  "" \
  '{
    "name": "اسم مختلف",
    "phone": "+966501234567"
  }' \
  "409"

echo ""

# ============================================================================
# 📖 GET Operations Tests
# ============================================================================

echo -e "${YELLOW}=== GET OPERATIONS ===${NC}"

# Test 7: Get all customers (paginated)
test_endpoint \
  "Get all customers (page 1, limit 10)" \
  "GET" \
  "?page=1&limit=10" \
  "" \
  "200"

# Test 8: Get all customers with sorting
test_endpoint \
  "Get all customers sorted by totalPurchases" \
  "GET" \
  "?page=1&limit=10&sortBy=totalPurchases&sortOrder=desc" \
  "" \
  "200"

# Test 9: Get customer by ID
test_endpoint \
  "Get customer by ID" \
  "GET" \
  "/$CUSTOMER_ID" \
  "" \
  "200"

# Test 10: Get non-existent customer (404)
test_endpoint \
  "Get non-existent customer" \
  "GET" \
  "/00000000-0000-0000-0000-000000000000" \
  "" \
  "404"

# Test 11: Search customers
test_endpoint \
  "Search customers by name" \
  "GET" \
  "/search?q=ahmad&limit=10" \
  "" \
  "200"

# Test 12: Get customers with debt
test_endpoint \
  "Get customers with outstanding debt" \
  "GET" \
  "/with-debt" \
  "" \
  "200"

# Test 13: Get high value customers
test_endpoint \
  "Get high-value customers (top spenders)" \
  "GET" \
  "/high-value?limit=5" \
  "" \
  "200"

# Test 14: Get customers with exceeded credit
test_endpoint \
  "Get customers with exceeded credit limit" \
  "GET" \
  "/credit-exceeded" \
  "" \
  "200"

# Test 15: Get customer statement
test_endpoint \
  "Get customer account statement" \
  "GET" \
  "/$CUSTOMER_ID/statement" \
  "" \
  "200"

# Test 16: Get system-wide statistics
test_endpoint \
  "Get customer statistics" \
  "GET" \
  "/statistics" \
  "" \
  "200"

echo ""

# ============================================================================
# ✏️ UPDATE Operations Tests
# ============================================================================

echo -e "${YELLOW}=== UPDATE OPERATIONS ===${NC}"

# Test 17: Update customer
test_endpoint \
  "Update customer details" \
  "PUT" \
  "/$CUSTOMER_ID" \
  '{
    "address": "الرياض، طريق الملك فهد",
    "notes": "تم تحديث العنوان"
  }' \
  "200"

# Test 18: Update credit limit
test_endpoint \
  "Update customer credit limit" \
  "POST" \
  "/$CUSTOMER_ID/update-credit-limit" \
  '{
    "creditLimit": 15000
  }' \
  "200"

# Test 19: Update with invalid credit limit (non-positive)
test_endpoint \
  "Update with invalid credit limit" \
  "POST" \
  "/$CUSTOMER_ID/update-credit-limit" \
  '{
    "creditLimit": -5000
  }' \
  "400"

# Test 20: Update non-existent customer (404)
test_endpoint \
  "Update non-existent customer" \
  "PUT" \
  "/00000000-0000-0000-0000-000000000000" \
  '{
    "name": "اسم جديد"
  }' \
  "404"

echo ""

# ============================================================================
# 🗑️ DELETE & RESTORE Operations Tests
# ============================================================================

echo -e "${YELLOW}=== DELETE & RESTORE OPERATIONS ===${NC}"

# Create a customer to delete
delete_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "عميل للحذف"
  }' \
  "$BASE_URL")

DELETE_CUSTOMER_ID=$(echo "$delete_response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

# Test 21: Delete customer (soft delete)
test_endpoint \
  "Delete customer (soft delete)" \
  "DELETE" \
  "/$DELETE_CUSTOMER_ID" \
  "" \
  "200"

# Test 22: Restore deleted customer
test_endpoint \
  "Restore deleted customer" \
  "POST" \
  "/$DELETE_CUSTOMER_ID/restore" \
  "" \
  "200"

# Test 23: Delete non-existent customer (404)
test_endpoint \
  "Delete non-existent customer" \
  "DELETE" \
  "/00000000-0000-0000-0000-000000000000" \
  "" \
  "404"

echo ""

# ============================================================================
# 📊 Test Results Summary
# ============================================================================

echo "============================================================================"
echo "📊 TEST RESULTS SUMMARY"
echo "============================================================================"
echo -e "✅ Passed: $PASSED"
echo -e "❌ Failed: $FAILED"
echo -e "📋 Total:  $TOTAL"

if [ $TOTAL -gt 0 ]; then
  success_rate=$((PASSED * 100 / TOTAL))
  echo -e "📈 Success Rate: $success_rate%"
fi

echo "============================================================================"

# Exit with error if any test failed
if [ $FAILED -gt 0 ]; then
  exit 1
else
  echo -e "${GREEN}🎉 All tests passed!${NC}"
  exit 0
fi
