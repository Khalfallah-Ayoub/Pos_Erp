#!/bin/bash

# Comprehensive Supplier API Testing Script
# Tests all supplier endpoints automatically using curl
# Run: bash test-suppliers-api.sh

set +e  # Don't exit on error

BASE_URL="http://localhost:3000"
PASS=0
FAIL=0
TOTAL=0

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test function
test_endpoint() {
  local test_name=$1
  local method=$2
  local endpoint=$3
  local data=$4
  local expected_status=$5
  local auth_token=$6

  TOTAL=$((TOTAL + 1))

  # Prepare curl command
  local cmd="curl -s -w '\n%{http_code}' -X $method '$BASE_URL$endpoint'"

  if [ -n "$data" ]; then
    cmd="$cmd -H 'Content-Type: application/json' -d '$data'"
  fi

  if [ -n "$auth_token" ]; then
    cmd="$cmd -H 'Authorization: Bearer $auth_token'"
  fi

  # Execute request
  local response=$(eval $cmd)
  local http_code=$(echo "$response" | tail -n 1)
  local body=$(echo "$response" | sed '$d')

  # Check status
  if [ "$http_code" == "$expected_status" ]; then
    echo -e "${GREEN}  [PASS]${NC} $test_name (HTTP $http_code)"
    PASS=$((PASS + 1))
  else
    echo -e "${RED}  [FAIL]${NC} $test_name (Expected: $expected_status, Got: $http_code)"
    FAIL=$((FAIL + 1))
    if [ -n "$body" ]; then
      echo "         Response: $(echo $body | head -c 150)..."
    fi
  fi
}

echo ""
echo -e "${BLUE}======================================================${NC}"
echo -e "${BLUE}        Supplier API Testing Script${NC}"
echo -e "${BLUE}======================================================${NC}"

# ==================== Authentication ====================
echo ""
echo -e "${YELLOW}1. Authentication${NC}"
echo "   ─────────────────────────────────────────────────"

LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"Admin@123"}')

ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -n "$ACCESS_TOKEN" ]; then
  echo -e "${GREEN}  [PASS]${NC} Admin login successful"
  PASS=$((PASS + 1))
else
  echo -e "${RED}  [FAIL]${NC} Admin login failed"
  FAIL=$((FAIL + 1))
  echo -e "${RED}Cannot proceed without authentication. Exiting...${NC}"
  exit 1
fi
TOTAL=$((TOTAL + 1))

# ==================== Create Supplier ====================
echo ""
echo -e "${YELLOW}2. Create Supplier${NC}"
echo "   ─────────────────────────────────────────────────"

TEST_SUPPLIER_NAME="مورد الاختبار $(date +%s)"
CREATE_RESPONSE=$(curl -s -w '\n%{http_code}' -X POST "$BASE_URL/suppliers" \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d "{\"name\":\"$TEST_SUPPLIER_NAME\",\"phone\":\"0555123456\",\"email\":\"supplier_$(date +%s)@test.com\",\"address\":\"عنوان الاختبار\",\"taxNumber\":\"TAX123\",\"notes\":\"ملاحظات الاختبار\"}")

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n 1)
CREATE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')
SUPPLIER_ID=$(echo "$CREATE_BODY" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ "$HTTP_CODE" == "201" ] && [ -n "$SUPPLIER_ID" ]; then
  echo -e "${GREEN}  [PASS]${NC} Create supplier (HTTP $HTTP_CODE)"
  PASS=$((PASS + 1))
else
  echo -e "${RED}  [FAIL]${NC} Create supplier (Got: $HTTP_CODE)"
  FAIL=$((FAIL + 1))
  echo "         Response: $CREATE_BODY" | head -c 200
fi
TOTAL=$((TOTAL + 1))

# Test duplicate supplier
test_endpoint "Create duplicate supplier (should fail)" "POST" "/suppliers" \
  "{\"name\":\"$TEST_SUPPLIER_NAME\",\"phone\":\"0555999888\"}" \
  "409" "$ACCESS_TOKEN"

# ==================== Read Operations ====================
echo ""
echo -e "${YELLOW}3. Read Operations${NC}"
echo "   ─────────────────────────────────────────────────"

if [ -n "$SUPPLIER_ID" ]; then
  # Get supplier by ID
  test_endpoint "Get supplier by ID" "GET" "/suppliers/$SUPPLIER_ID" "" "200" "$ACCESS_TOKEN"

  # Get supplier details
  test_endpoint "Get supplier details" "GET" "/suppliers/$SUPPLIER_ID/details" "" "200" "$ACCESS_TOKEN"

  # Get supplier balance
  test_endpoint "Get supplier balance" "GET" "/suppliers/$SUPPLIER_ID/balance" "" "200" "$ACCESS_TOKEN"
fi

# Get all suppliers
test_endpoint "Get all suppliers (paginated)" "GET" "/suppliers?page=1&limit=10" "" "200" "$ACCESS_TOKEN"

# Get active suppliers
test_endpoint "Get active suppliers" "GET" "/suppliers/active" "" "200" "$ACCESS_TOKEN"

# Get suppliers with debt
test_endpoint "Get suppliers with debt" "GET" "/suppliers/with-debt" "" "200" "$ACCESS_TOKEN"

# Get statistics
test_endpoint "Get supplier statistics" "GET" "/suppliers/statistics" "" "200" "$ACCESS_TOKEN"

# Search suppliers
test_endpoint "Search suppliers" "GET" "/suppliers/search?q=Test" "" "200" "$ACCESS_TOKEN"

# ==================== Update Operations ====================
echo ""
echo -e "${YELLOW}4. Update Operations${NC}"
echo "   ─────────────────────────────────────────────────"

if [ -n "$SUPPLIER_ID" ]; then
  # Update supplier with unique phone
  test_endpoint "Update supplier" "PUT" "/suppliers/$SUPPLIER_ID" \
    "{\"name\":\"$TEST_SUPPLIER_NAME - محدث\",\"phone\":\"+9665$(date +%s | tail -c 9)\"}" \
    "200" "$ACCESS_TOKEN"

  # Update email
  test_endpoint "Update supplier email" "PUT" "/suppliers/$SUPPLIER_ID" \
    "{\"email\":\"updated_$(date +%s)@test.com\"}" \
    "200" "$ACCESS_TOKEN"
fi

# ==================== Balance Operations ====================
echo ""
echo -e "${YELLOW}5. Balance Operations${NC}"
echo "   ─────────────────────────────────────────────────"

if [ -n "$SUPPLIER_ID" ]; then
  # Record purchase (increase balance)
  test_endpoint "Record purchase (+1000)" "POST" "/suppliers/$SUPPLIER_ID/purchase" \
    "{\"amount\":1000}" \
    "200" "$ACCESS_TOKEN"

  # Record payment (decrease balance)
  test_endpoint "Record payment (-500)" "POST" "/suppliers/$SUPPLIER_ID/payment" \
    "{\"amount\":500}" \
    "200" "$ACCESS_TOKEN"

  # Get balance after operations
  test_endpoint "Verify balance after operations" "GET" "/suppliers/$SUPPLIER_ID/balance" "" "200" "$ACCESS_TOKEN"

  # Test invalid amount
  test_endpoint "Record payment with invalid amount (should fail)" "POST" "/suppliers/$SUPPLIER_ID/payment" \
    "{\"amount\":-100}" \
    "400" "$ACCESS_TOKEN"
fi

# ==================== Status Operations ====================
echo ""
echo -e "${YELLOW}6. Status Operations${NC}"
echo "   ─────────────────────────────────────────────────"

if [ -n "$SUPPLIER_ID" ]; then
  # Deactivate supplier
  test_endpoint "Deactivate supplier" "POST" "/suppliers/$SUPPLIER_ID/deactivate" "" "200" "$ACCESS_TOKEN"

  # Activate supplier
  test_endpoint "Activate supplier" "POST" "/suppliers/$SUPPLIER_ID/activate" "" "200" "$ACCESS_TOKEN"
fi

# ==================== Delete Operations ====================
echo ""
echo -e "${YELLOW}7. Delete Operations${NC}"
echo "   ─────────────────────────────────────────────────"

if [ -n "$SUPPLIER_ID" ]; then
  # Soft delete supplier
  test_endpoint "Delete supplier (soft delete)" "DELETE" "/suppliers/$SUPPLIER_ID" "" "200" "$ACCESS_TOKEN"

  # Restore supplier
  test_endpoint "Restore deleted supplier" "POST" "/suppliers/$SUPPLIER_ID/restore" "" "200" "$ACCESS_TOKEN"

  # Final delete
  test_endpoint "Final delete supplier" "DELETE" "/suppliers/$SUPPLIER_ID" "" "200" "$ACCESS_TOKEN"
fi

# Test non-existent supplier
test_endpoint "Get non-existent supplier (should fail)" "GET" "/suppliers/00000000-0000-0000-0000-000000000000" "" "404" "$ACCESS_TOKEN"

# ==================== Authorization Tests ====================
echo ""
echo -e "${YELLOW}8. Authorization Tests${NC}"
echo "   ─────────────────────────────────────────────────"

# Test without token
test_endpoint "Access without token (should fail)" "GET" "/suppliers" "" "401"

# Test with invalid token
TOTAL=$((TOTAL + 1))
INVALID_RESPONSE=$(curl -s -w '\n%{http_code}' -X GET "$BASE_URL/suppliers" \
  -H "Authorization: Bearer invalid_token_here")
INVALID_CODE=$(echo "$INVALID_RESPONSE" | tail -n 1)

if [ "$INVALID_CODE" == "401" ]; then
  echo -e "${GREEN}  [PASS]${NC} Access with invalid token (HTTP 401)"
  PASS=$((PASS + 1))
else
  echo -e "${RED}  [FAIL]${NC} Access with invalid token (Expected: 401, Got: $INVALID_CODE)"
  FAIL=$((FAIL + 1))
fi

# ==================== Validation Tests ====================
echo ""
echo -e "${YELLOW}9. Validation Tests${NC}"
echo "   ─────────────────────────────────────────────────"

# Test empty name
test_endpoint "Create with empty name (should fail)" "POST" "/suppliers" \
  "{\"name\":\"\"}" \
  "400" "$ACCESS_TOKEN"

# Test invalid email
test_endpoint "Create with invalid email (should fail)" "POST" "/suppliers" \
  "{\"name\":\"Valid Name\",\"email\":\"invalid-email\"}" \
  "400" "$ACCESS_TOKEN"

# ==================== Summary ====================
echo ""
echo -e "${BLUE}======================================================${NC}"
echo -e "${BLUE}                    Test Summary${NC}"
echo -e "${BLUE}======================================================${NC}"
echo ""
echo -e "  ${GREEN}Passed:${NC} $PASS/$TOTAL"
echo -e "  ${RED}Failed:${NC} $FAIL/$TOTAL"

if [ $FAIL -eq 0 ]; then
  PERCENTAGE=100
  EMOJI="SUCCESS"
  COLOR=$GREEN
else
  PERCENTAGE=$((PASS * 100 / TOTAL))
  if [ $PERCENTAGE -ge 80 ]; then
    EMOJI="GOOD"
    COLOR=$YELLOW
  else
    EMOJI="NEEDS WORK"
    COLOR=$RED
  fi
fi

echo ""
echo -e "${BLUE}======================================================${NC}"
echo -e "  ${COLOR}Result: ${PERCENTAGE}% - $EMOJI${NC}"
echo -e "${BLUE}======================================================${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
  exit 0
else
  exit 1
fi
