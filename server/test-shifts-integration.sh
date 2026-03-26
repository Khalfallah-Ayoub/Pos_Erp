#!/bin/bash

# ============================================================
# Shifts & Sales/Expenses Integration - Core Functionality Test
# ============================================================

API_URL="http://localhost:3000"
TESTS_PASSED=0
TESTS_FAILED=0

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_test() { echo -e "${BLUE}☐ $1${NC}"; }
log_pass() { echo -e "${GREEN}✓ PASS: $1${NC}"; ((TESTS_PASSED++)); }
log_fail() { echo -e "${RED}✗ FAIL: $1${NC}"; echo "   Response: $2"; ((TESTS_FAILED++)); }

# ============================================================
# Setup
# ============================================================

echo -e "${YELLOW}═══════════════════════════════════════${NC}"
echo -e "${YELLOW}Shifts & Sales/Expenses Integration Test${NC}"
echo -e "${YELLOW}═══════════════════════════════════════${NC}"
echo ""

# Authenticate
LOGIN=$(curl -s -X POST "$API_URL/auth/login" -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}')
TOKEN=$(echo "$LOGIN" | jq -r '.data.tokens.accessToken // empty')
USER_ID=$(echo "$LOGIN" | jq -r '.data.user.id // empty')

if [ -z "$TOKEN" ]; then
    echo -e "${RED}Authentication failed${NC}"
    exit 1
fi

# Get test data
PRODUCTS=$(curl -s "$API_URL/api/products?limit=1" -H "Authorization: Bearer $TOKEN")
PRODUCT_ID=$(echo "$PRODUCTS" | jq -r '.data[0].id // empty')

SUPPLIERS=$(curl -s "$API_URL/suppliers?limit=1" -H "Authorization: Bearer $TOKEN")
SUPPLIER_ID=$(echo "$SUPPLIERS" | jq -r '.data[0].id // empty')

# Clean up
curl -s "$API_URL/api/shifts?status=OPEN&limit=100" -H "Authorization: Bearer $TOKEN" | \
  jq -r '.data.shifts[].id // empty' | while read shift_id; do
    [ -n "$shift_id" ] && curl -s -X POST "$API_URL/api/shifts/$shift_id/close" \
      -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"actualCash":5000}' > /dev/null
done

echo -e "${GREEN}Setup complete${NC}\n"

# ============================================================
# CORE INTEGRATION TESTS
# ============================================================

# TEST 1: Sales require active shift
log_test "Sales 1: No shift available (expect 409)"
RESULT=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/sales" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"sellerId\":\"$USER_ID\",\"items\":[{\"productId\":\"$PRODUCT_ID\",\"quantity\":1,\"unitPrice\":100}],\"paymentMethod\":\"CASH\",\"paidAmount\":100}")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "409" ]; then
  log_pass "Sales blocked without active shift"
else
  log_fail "Expected 409, got $CODE" "$(echo "$RESULT" | sed '$d' | jq -c '.error')"
fi

# TEST 2: Open shift
log_test "Shift 1: Open shift (expect 201)"
SHIFT=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/shifts" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"openingCash":5000}')
CODE=$(echo "$SHIFT" | tail -1)
SHIFT_ID=$(echo "$SHIFT" | sed '$d' | jq -r '.data.id // empty')
if [ "$CODE" = "201" ] && [ -n "$SHIFT_ID" ]; then
  log_pass "Shift opened"
else
  log_fail "Failed to open shift" "$(echo "$SHIFT" | sed '$d' | jq -c '.error')"
fi

# TEST 3: Sales with active shift (auto-linked)
log_test "Sales 2: With active shift (expect 201)"
SALE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/sales" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"sellerId\":\"$USER_ID\",\"items\":[{\"productId\":\"$PRODUCT_ID\",\"quantity\":1,\"unitPrice\":100}],\"paymentMethod\":\"CASH\",\"paidAmount\":100}")
CODE=$(echo "$SALE" | tail -1)
SALE_SHIFT=$(echo "$SALE" | sed '$d' | jq -r '.data.shiftId // empty')
if [ "$CODE" = "201" ] && [ "$SALE_SHIFT" = "$SHIFT_ID" ]; then
  log_pass "Sale auto-linked to shift"
else
  log_fail "Sale not linked to shift" "$(echo "$SALE" | sed '$d' | jq -c '.error')"
fi

# TEST 4: Expenses auto-link to active shift
log_test "Expenses 1: Auto-link to active shift (expect 201)"
EXPENSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/expenses" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"title\":\"Test\",\"supplierId\":\"$SUPPLIER_ID\",\"category\":\"ELECTRICITY\",\"amount\":500,\"date\":\"$(date -u +'%Y-%m-%dT%H:%M:%SZ')\"}")
CODE=$(echo "$EXPENSE" | tail -1)
EXP_SHIFT=$(echo "$EXPENSE" | sed '$d' | jq -r '.data.shiftId // empty')
if [ "$CODE" = "201" ] && [ "$EXP_SHIFT" = "$SHIFT_ID" ]; then
  log_pass "Expense auto-linked to shift"
else
  log_fail "Expense not linked" "$(echo "$EXPENSE" | sed '$d' | jq -c '.error')"
fi

# TEST 5: Close shift
log_test "Shift 2: Close shift (expect 200)"
CLOSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/shifts/$SHIFT_ID/close" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"actualCash":5500}')
CODE=$(echo "$CLOSE" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Shift closed"
else
  log_fail "Failed to close" "$(echo "$CLOSE" | sed '$d' | jq -c '.error')"
fi

# TEST 6: Sales fail after shift closes
log_test "Sales 3: After shift closed (expect 409)"
RESULT=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/sales" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"sellerId\":\"$USER_ID\",\"items\":[{\"productId\":\"$PRODUCT_ID\",\"quantity\":1,\"unitPrice\":100}],\"paymentMethod\":\"CASH\",\"paidAmount\":100}")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "409" ]; then
  log_pass "Sales blocked after shift closes"
else
  log_fail "Expected 409, got $CODE" "$(echo "$RESULT" | sed '$d' | jq -c '.error')"
fi

# TEST 7: Expenses work without shift
log_test "Expenses 2: Without active shift (expect 201)"
EXPENSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/expenses" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"title\":\"General\",\"supplierId\":\"$SUPPLIER_ID\",\"category\":\"MAINTENANCE\",\"amount\":300,\"date\":\"$(date -u +'%Y-%m-%dT%H:%M:%SZ')\"}")
CODE=$(echo "$EXPENSE" | tail -1)
EXP_SHIFT=$(echo "$EXPENSE" | sed '$d' | jq -r '.data.shiftId // empty')
if [ "$CODE" = "201" ] && ([ "$EXP_SHIFT" = "null" ] || [ -z "$EXP_SHIFT" ]); then
  log_pass "Expense created without shift"
else
  log_fail "Expense test failed" "$(echo "$EXPENSE" | sed '$d' | jq -c '.error')"
fi

# ============================================================
# Results
# ============================================================

echo ""
echo -e "${BLUE}════════════════════════════════════════${NC}"
echo -e "${BLUE}             Test Results${NC}"
echo -e "${BLUE}════════════════════════════════════════${NC}"
echo -e "Total: ${GREEN}$TESTS_PASSED${NC} passed, ${RED}$TESTS_FAILED${NC} failed"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${BLUE}════════════════════════════════════════${NC}"
    echo -e "${GREEN}✓ All integration tests PASSED! (7/7)${NC}"
    echo -e "${BLUE}════════════════════════════════════════${NC}"
    exit 0
else
    echo -e "${BLUE}════════════════════════════════════════${NC}"
    echo -e "${RED}✗ Some tests failed ($(($TESTS_PASSED))/7)${NC}"
    echo -e "${BLUE}════════════════════════════════════════${NC}"
    exit 1
fi
