#!/bin/bash

# ============================================
# Comprehensive Audit Logging Test Suite
# ============================================

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Test Counter
PASSED=0
FAILED=0
TOTAL=0

# Get token
get_token() {
  local response=$(curl -s -X POST http://localhost:3000/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"Admin@123"}')

  echo "$response" | jq -r '.data.tokens.accessToken'
}

# Test function
test_case() {
  local name=$1
  local method=$2
  local endpoint=$3
  local token=$4
  local data=$5
  local expected_status=$6

  TOTAL=$((TOTAL + 1))

  if [ "$method" == "GET" ]; then
    response=$(curl -s -w "\n%{http_code}" -X GET "$endpoint" \
      -H "Authorization: Bearer $token")
  else
    response=$(curl -s -w "\n%{http_code}" -X POST "$endpoint" \
      -H "Authorization: Bearer $token" \
      -H "Content-Type: application/json" \
      -d "$data")
  fi

  body=$(echo "$response" | head -n -1)
  status=$(echo "$response" | tail -n 1)

  if [ "$status" == "$expected_status" ]; then
    echo -e "${GREEN}✅ Test $TOTAL: $name (Status: $status)${NC}"
    PASSED=$((PASSED + 1))
    echo "$body"
  else
    echo -e "${RED}❌ Test $TOTAL: $name (Expected: $expected_status, Got: $status)${NC}"
    echo "Response: $body"
    FAILED=$((FAILED + 1))
  fi
  echo ""
}

# ====================
# MAIN TEST SUITE
# ====================

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  AUDIT LOGGING - COMPREHENSIVE TESTS  ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Get token
echo -e "${YELLOW}🔐 Getting authentication token...${NC}"
TOKEN=$(get_token)
if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
  echo -e "${RED}❌ Failed to get token${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Token obtained${NC}"
echo ""

# ====================
# SECTION 1: BASIC AUDIT LOG RETRIEVAL
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}SECTION 1: Basic Audit Log Retrieval${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Test 1.1: Get audit logs without pagination
test_case "Get all audit logs" "GET" "http://localhost:3000/api/audit-logs" "$TOKEN" "" "200"

# Test 1.2: Get audit logs with pagination
test_case "Get audit logs with limit=5" "GET" "http://localhost:3000/api/audit-logs?limit=5" "$TOKEN" "" "200"

# Test 1.3: Get audit logs with offset
test_case "Get audit logs with offset=0&limit=10" "GET" "http://localhost:3000/api/audit-logs?offset=0&limit=10" "$TOKEN" "" "200"

echo ""

# ====================
# SECTION 2: PERSONAL ACTIVITY
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}SECTION 2: Personal Activity Endpoint${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Test 2.1: Get personal activity
test_case "Get my activity" "GET" "http://localhost:3000/api/audit-logs/my-activity" "$TOKEN" "" "200"

# Test 2.2: Get personal activity with limit
test_case "Get my activity with limit=3" "GET" "http://localhost:3000/api/audit-logs/my-activity?limit=3" "$TOKEN" "" "200"

echo ""

# ====================
# SECTION 3: LOGGING OPERATIONS
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}SECTION 3: Testing Operation Logging${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Get initial count
INITIAL=$(curl -s -X GET "http://localhost:3000/api/audit-logs?limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.pagination.total')
echo "Initial audit log count: $INITIAL"
echo ""

# Test 3.1: CREATE operation
echo -e "${YELLOW}3.1 Testing CREATE operation...${NC}"
CREATE_DATA='{"name":"Test Customer for Audit","phone":"+213777111111","email":"audit.test@test.com"}'
CREATE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/customers \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "$CREATE_DATA")
CUSTOMER_ID=$(echo "$CREATE_RESPONSE" | jq -r '.data.id')
echo -e "${GREEN}✅ Created customer: $CUSTOMER_ID${NC}"

sleep 1

# Test 3.2: Verify CREATE was logged
echo -e "${YELLOW}3.2 Verifying CREATE operation was logged...${NC}"
AFTER_CREATE=$(curl -s -X GET "http://localhost:3000/api/audit-logs?limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.pagination.total')
echo "Audit log count after CREATE: $AFTER_CREATE"
if [ "$AFTER_CREATE" -gt "$INITIAL" ]; then
  echo -e "${GREEN}✅ CREATE operation was logged${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ CREATE operation was NOT logged${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# Test 3.3: UPDATE operation
echo -e "${YELLOW}3.3 Testing UPDATE operation...${NC}"
UPDATE_DATA='{"name":"Updated Audit Customer","phone":"+213777222222"}'
UPDATE_RESPONSE=$(curl -s -X PUT "http://localhost:3000/api/customers/$CUSTOMER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "$UPDATE_DATA")
echo -e "${GREEN}✅ Updated customer${NC}"

sleep 1

# Test 3.4: Verify UPDATE was logged
echo -e "${YELLOW}3.4 Verifying UPDATE operation was logged...${NC}"
AFTER_UPDATE=$(curl -s -X GET "http://localhost:3000/api/audit-logs?limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.pagination.total')
echo "Audit log count after UPDATE: $AFTER_UPDATE"
if [ "$AFTER_UPDATE" -gt "$AFTER_CREATE" ]; then
  echo -e "${GREEN}✅ UPDATE operation was logged${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ UPDATE operation was NOT logged${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# Test 3.5: DELETE operation
echo -e "${YELLOW}3.5 Testing DELETE operation...${NC}"
DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "http://localhost:3000/api/customers/$CUSTOMER_ID" \
  -H "Authorization: Bearer $TOKEN")
DELETE_STATUS=$(echo "$DELETE_RESPONSE" | tail -n 1)
echo -e "${GREEN}✅ Deleted customer (Status: $DELETE_STATUS)${NC}"

sleep 1

# Test 3.6: Verify DELETE was logged
echo -e "${YELLOW}3.6 Verifying DELETE operation was logged...${NC}"
AFTER_DELETE=$(curl -s -X GET "http://localhost:3000/api/audit-logs?limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.pagination.total')
echo "Audit log count after DELETE: $AFTER_DELETE"
if [ "$AFTER_DELETE" -gt "$AFTER_UPDATE" ]; then
  echo -e "${GREEN}✅ DELETE operation was logged${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ DELETE operation was NOT logged${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# ====================
# SECTION 4: AUDIT LOG CONTENT VALIDATION
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}SECTION 4: Audit Log Content Validation${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Test 4.1: Check log has required fields
echo -e "${YELLOW}4.1 Checking log entry has required fields...${NC}"
LOG_ENTRY=$(curl -s -X GET "http://localhost:3000/api/audit-logs?limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.data[0]')

HAS_ID=$(echo "$LOG_ENTRY" | jq 'has("id")' 2>/dev/null)
HAS_USER_ID=$(echo "$LOG_ENTRY" | jq 'has("userId")' 2>/dev/null)
HAS_ACTION=$(echo "$LOG_ENTRY" | jq 'has("action")' 2>/dev/null)
HAS_CREATED_AT=$(echo "$LOG_ENTRY" | jq 'has("createdAt")' 2>/dev/null)

if [ "$HAS_ID" == "true" ] && [ "$HAS_USER_ID" == "true" ] && [ "$HAS_ACTION" == "true" ] && [ "$HAS_CREATED_AT" == "true" ]; then
  echo -e "${GREEN}✅ Log entry has all required fields${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ Log entry missing required fields${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))

echo "Log entry:"
echo "$LOG_ENTRY" | jq '.' 2>/dev/null | head -15
echo ""

# Test 4.2: Check userId matches current user
echo -e "${YELLOW}4.2 Checking userId matches current user...${NC}"
CURRENT_USER=$(curl -s -X GET "http://localhost:3000/auth/me" \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data.id')
LOG_USER=$(echo "$LOG_ENTRY" | jq -r '.userId')

if [ "$CURRENT_USER" == "$LOG_USER" ]; then
  echo -e "${GREEN}✅ UserID matches current user${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ UserID does NOT match${NC}"
  echo "Current User: $CURRENT_USER"
  echo "Log User: $LOG_USER"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# ====================
# SECTION 5: PAGINATION
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}SECTION 5: Pagination Tests${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Test 5.1: Pagination with different limits
echo -e "${YELLOW}5.1 Testing pagination with limit=2...${NC}"
PAGE1=$(curl -s -X GET "http://localhost:3000/api/audit-logs?limit=2&offset=0" \
  -H "Authorization: Bearer $TOKEN")
PAGE1_COUNT=$(echo "$PAGE1" | jq '.data.data | length')
echo "Page 1 entries: $PAGE1_COUNT (expected: 2)"
if [ "$PAGE1_COUNT" -le "2" ]; then
  echo -e "${GREEN}✅ Pagination limit works${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ Pagination limit not working${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# Test 5.2: Check pagination metadata
echo -e "${YELLOW}5.2 Checking pagination metadata...${NC}"
META=$(echo "$PAGE1" | jq '.data.pagination')
HAS_TOTAL=$(echo "$META" | jq 'has("total")' 2>/dev/null)
HAS_LIMIT=$(echo "$META" | jq 'has("limit")' 2>/dev/null)
HAS_OFFSET=$(echo "$META" | jq 'has("offset")' 2>/dev/null)

if [ "$HAS_TOTAL" == "true" ] && [ "$HAS_LIMIT" == "true" ] && [ "$HAS_OFFSET" == "true" ]; then
  echo -e "${GREEN}✅ Pagination metadata complete${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ Pagination metadata incomplete${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))

echo "Pagination metadata:"
echo "$META" | jq '.'
echo ""

# ====================
# SECTION 6: ERROR HANDLING
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}SECTION 6: Error Handling & Authorization${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Test 6.1: Unauthorized access (no token)
echo -e "${YELLOW}6.1 Testing unauthorized access (no token)...${NC}"
UNAUTH=$(curl -s -w "\n%{http_code}" -X GET "http://localhost:3000/api/audit-logs")
UNAUTH_STATUS=$(echo "$UNAUTH" | tail -n 1)
if [ "$UNAUTH_STATUS" == "401" ]; then
  echo -e "${GREEN}✅ Unauthorized request properly rejected (401)${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ Unauthorized request not rejected (Got: $UNAUTH_STATUS)${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# Test 6.2: Invalid token
echo -e "${YELLOW}6.2 Testing invalid token...${NC}"
INVALID_TOKEN="invalid.token.here"
INVALID=$(curl -s -w "\n%{http_code}" -X GET "http://localhost:3000/api/audit-logs" \
  -H "Authorization: Bearer $INVALID_TOKEN")
INVALID_STATUS=$(echo "$INVALID" | tail -n 1)
if [ "$INVALID_STATUS" == "401" ]; then
  echo -e "${GREEN}✅ Invalid token properly rejected (401)${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ Invalid token not rejected (Got: $INVALID_STATUS)${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# ====================
# SECTION 7: RESPONSE FORMAT
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}SECTION 7: Response Format Validation${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

RESPONSE=$(curl -s -X GET "http://localhost:3000/api/audit-logs?limit=1" \
  -H "Authorization: Bearer $TOKEN")

# Test 7.1: Check response has success field
echo -e "${YELLOW}7.1 Checking response structure...${NC}"
HAS_SUCCESS=$(echo "$RESPONSE" | jq 'has("success")' 2>/dev/null)
HAS_DATA=$(echo "$RESPONSE" | jq 'has("data")' 2>/dev/null)
HAS_MESSAGE=$(echo "$RESPONSE" | jq 'has("message")' 2>/dev/null)
HAS_TIMESTAMP=$(echo "$RESPONSE" | jq 'has("timestamp")' 2>/dev/null)

if [ "$HAS_SUCCESS" == "true" ] && [ "$HAS_DATA" == "true" ]; then
  echo -e "${GREEN}✅ Response structure is valid${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ Response structure is invalid${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))

# Test 7.2: Check success value is true
echo -e "${YELLOW}7.2 Checking success value...${NC}"
SUCCESS=$(echo "$RESPONSE" | jq '.success')
if [ "$SUCCESS" == "true" ]; then
  echo -e "${GREEN}✅ Success value is true${NC}"
  PASSED=$((PASSED + 1))
else
  echo -e "${RED}❌ Success value is not true (Got: $SUCCESS)${NC}"
  FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# ====================
# FINAL SUMMARY
# ====================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}FINAL TEST SUMMARY${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${BLUE}Total Tests:${NC} $TOTAL"
echo -e "${GREEN}Passed:${NC} $PASSED"
echo -e "${RED}Failed:${NC} $FAILED"

if [ "$FAILED" -eq 0 ]; then
  echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║  ✅ ALL TESTS PASSED! (${PASSED}/${TOTAL})      ║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
  exit 0
else
  echo -e "${RED}╔════════════════════════════════════════╗${NC}"
  echo -e "${RED}║  ❌ SOME TESTS FAILED (${PASSED}/${TOTAL})        ║${NC}"
  echo -e "${RED}╚════════════════════════════════════════╝${NC}"
  exit 1
fi
