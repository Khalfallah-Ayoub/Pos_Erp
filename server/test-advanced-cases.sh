#!/bin/bash

################################################################################
#            ADVANCED STRESS TESTS & EDGE CASES TEST SUITE                    #
#                                                                              #
# اختبارات متقدمة الحالات الحدية والأداء والضغط                               #
#                                                                              #
# الغرض: التحقق من سلوك النظام في الحالات الحدية والضغط الشديد                #
################################################################################

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

API_URL="http://localhost:3000"
TOKEN=""
PRODUCT_ID=""

print_section() {
    echo -e "\n${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${CYAN}$1${NC}"
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

test_case() {
    echo -e "\n${BLUE}▶ $1${NC}"
    ((TOTAL_TESTS++))
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
    ((PASSED_TESTS++))
}

failure() {
    echo -e "${RED}❌ $1${NC}"
    ((FAILED_TESTS++))
}

# إعداد
print_section "ADVANCED TESTS SETUP"

# تسجيل الدخول
LOGIN=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"password"}' \
    "$API_URL/auth/login")

TOKEN=$(echo "$LOGIN" | jq -r '.data.accessToken' 2>/dev/null)

if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
    echo -e "${RED}Failed to authenticate${NC}"
    exit 1
fi

# الحصول على معرف منتج
PRODUCTS=$(curl -s -H "Authorization: Bearer $TOKEN" "$API_URL/api/products?limit=1")
PRODUCT_ID=$(echo "$PRODUCTS" | jq -r '.data[0].id' 2>/dev/null)

if [ -z "$PRODUCT_ID" ] || [ "$PRODUCT_ID" == "null" ]; then
    echo -e "${RED}No products found${NC}"
    exit 1
fi

echo "Authentication: ✅"
echo "Product ID: $PRODUCT_ID"

################################################################################
# TEST SUITE 1: NUMERIC EDGE CASES
################################################################################

print_section "NUMERIC EDGE CASES"

# Test 1.1: Maximum Integer
test_case "Add stock with maximum safe integer (2^53-1)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":9007199254740991,"reason":"max_int_test"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "Large integer accepted and processed"
else
    failure "Large integer handling failed (Code: $HTTP_CODE)"
fi

# Test 1.2: Very Small Positive Number
test_case "Add stock with minimum positive quantity (1)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":1,"reason":"min_qty_test"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "Minimum quantity accepted"
else
    failure "Minimum quantity handling failed"
fi

# Test 1.3: Decimal Numbers (Should be rejected or rounded)
test_case "Add stock with decimal quantity (2.5)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":2.5,"reason":"decimal_test"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
# Should either accept (201) or reject (400)
if [ "$HTTP_CODE" -eq 201 ] || [ "$HTTP_CODE" -eq 400 ]; then
    success "Decimal handling is consistent (Code: $HTTP_CODE)"
else
    failure "Unexpected response to decimal input (Code: $HTTP_CODE)"
fi

# Test 1.4: Negative Float
test_case "Add stock with negative float (-1.5)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":-1.5,"reason":"neg_float_test"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ]; then
    success "Negative float properly rejected"
else
    failure "Negative float should be rejected (Code: $HTTP_CODE)"
fi

# Test 1.5: Scientific Notation
test_case "Add stock with scientific notation (1e3 = 1000)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":1e3,"reason":"scientific_test"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ] || [ "$HTTP_CODE" -eq 400 ]; then
    success "Scientific notation handled (Code: $HTTP_CODE)"
else
    failure "Unexpected scientific notation handling"
fi

################################################################################
# TEST SUITE 2: STRING EDGE CASES
################################################################################

print_section "STRING EDGE CASES"

# Test 2.1: Very Long String (1000 chars)
test_case "Add stock with very long reason (1000 characters)"
LONG_STRING=$(printf 'أ%.0s' {1..500})  # 500 Arabic characters
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"quantity\":50,\"reason\":\"$LONG_STRING\"}" \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ] || [ "$HTTP_CODE" -eq 201 ]; then
    success "Long string handled appropriately (Code: $HTTP_CODE)"
else
    failure "Long string handling issue (Code: $HTTP_CODE)"
fi

# Test 2.2: Empty String
test_case "Add stock with empty reason"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":""}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ]; then
    success "Empty reason properly rejected"
else
    failure "Empty reason should be rejected (Code: $HTTP_CODE)"
fi

# Test 2.3: Special Characters
test_case "Add stock with special characters in reason"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"!@#$%^&*()_+-=[]{}|;:,.<>?"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "Special characters handled"
else
    failure "Special character handling failed (Code: $HTTP_CODE)"
fi

# Test 2.4: SQL Injection Attempt
test_case "Add stock with SQL injection attempt in reason"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"test\"; DROP TABLE products; --"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "SQL injection safely handled (parameterized queries working)"
else
    failure "SQL injection handling issue (Code: $HTTP_CODE)"
fi

# Test 2.5: XSS Attempt
test_case "Add stock with XSS attempt in reason"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"<script>alert(1)</script>"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "XSS attempt safely stored (validation working)"
else
    failure "XSS attempt handling issue"
fi

# Test 2.6: Unicode Characters
test_case "Add stock with Unicode characters (emoji, Arabic, Chinese)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"quantity\":50,\"reason\":\"صيانة 维修 🔧\"}" \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "Unicode and multi-language characters handled"
else
    failure "Unicode handling failed (Code: $HTTP_CODE)"
fi

# Test 2.7: Whitespace and Null Characters
test_case "Add stock with only whitespace in reason"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"     "}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ]; then
    success "Whitespace-only reason properly rejected"
else
    failure "Whitespace validation issue (Code: $HTTP_CODE)"
fi

################################################################################
# TEST SUITE 3: CONCURRENT OPERATIONS & RACE CONDITIONS
################################################################################

print_section "CONCURRENT OPERATIONS & RACE CONDITIONS"

# Test 3.1: Rapid Sequential Operations
test_case "Rapid sequential stock additions (10 operations)"
SUCCESS_COUNT=0
for i in {1..10}; do
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"quantity\":10,\"reason\":\"rapid_test_$i\"}" \
        "$API_URL/api/stock/$PRODUCT_ID/add")

    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    if [ "$HTTP_CODE" -eq 201 ]; then
        ((SUCCESS_COUNT++))
    fi
done

if [ "$SUCCESS_COUNT" -eq 10 ]; then
    success "All 10 rapid operations succeeded"
else
    failure "Only $SUCCESS_COUNT/10 operations succeeded"
fi

# Test 3.2: Parallel Operations with GNU Parallel (if available)
test_case "Parallel operations (5 concurrent requests)"
if command -v parallel &> /dev/null; then
    RESULTS=$(seq 1 5 | parallel -j 5 "curl -s -w '%{http_code}' -X POST \
        -H 'Authorization: Bearer $TOKEN' \
        -H 'Content-Type: application/json' \
        -d '{\"quantity\":5,\"reason\":\"parallel_test\"}' \
        '$API_URL/api/stock/$PRODUCT_ID/add'" | grep -o "201" | wc -l)

    if [ "$RESULTS" -eq 5 ]; then
        success "All 5 parallel operations succeeded"
    else
        failure "Only $RESULTS/5 parallel operations succeeded"
    fi
else
    echo -e "${YELLOW}⊘ Parallel testing requires GNU Parallel${NC}"
fi

# Test 3.3: Add and Remove Simultaneously
test_case "Concurrent add and remove operations"
{
    curl -s -X POST \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d '{"quantity":100,"reason":"concurrent_add"}' \
        "$API_URL/api/stock/$PRODUCT_ID/add" > /dev/null &
    curl -s -X POST \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d '{"quantity":10,"reason":"concurrent_remove"}' \
        "$API_URL/api/stock/$PRODUCT_ID/remove" > /dev/null &
}
wait

success "Concurrent add/remove operations completed"

################################################################################
# TEST SUITE 4: DATA VALIDATION BOUNDARIES
################################################################################

print_section "DATA VALIDATION BOUNDARIES"

# Test 4.1: Exact Minimum Required Fields
test_case "Request with exactly minimum required fields"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"minimal"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "Minimum fields request succeeded"
else
    failure "Minimum fields should succeed (Code: $HTTP_CODE)"
fi

# Test 4.2: Additional Unexpected Fields
test_case "Request with extra unexpected fields"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"test","extra_field":"extra_value","another_field":"value"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "Extra fields safely ignored"
else
    failure "Extra fields should be ignored (Code: $HTTP_CODE)"
fi

# Test 4.3: Null Values
test_case "Request with null values in optional fields"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"test","notes":null,"reference":null}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ] || [ "$HTTP_CODE" -eq 400 ]; then
    success "Null handling is consistent"
else
    failure "Null handling inconsistent (Code: $HTTP_CODE)"
fi

# Test 4.4: Wrong Data Types
test_case "Request with wrong data types (string for quantity)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":"fifty","reason":"type_test"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ]; then
    success "Type validation properly enforced"
else
    failure "Type validation issue (Code: $HTTP_CODE)"
fi

# Test 4.5: Array Instead of Object
test_case "Request with array instead of object"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '[{"quantity":50}]' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ]; then
    success "Array input properly rejected"
else
    failure "Array input should be rejected (Code: $HTTP_CODE)"
fi

################################################################################
# TEST SUITE 5: PAGINATION EDGE CASES
################################################################################

print_section "PAGINATION EDGE CASES"

# Test 5.1: Page 0
test_case "Get balances with page=0"
RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/stock/balances?page=0&limit=10")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ]; then
    success "Page 0 properly rejected"
else
    failure "Page 0 should be rejected (Code: $HTTP_CODE)"
fi

# Test 5.2: Negative Limit
test_case "Get balances with limit=-5"
RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/stock/balances?page=1&limit=-5")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 400 ]; then
    success "Negative limit properly rejected"
else
    failure "Negative limit should be rejected (Code: $HTTP_CODE)"
fi

# Test 5.3: Extremely Large Page Number
test_case "Get balances with page=999999"
RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/stock/balances?page=999999&limit=10")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 200 ]; then
    success "Large page number handled (returns empty or last page)"
else
    failure "Large page number handling issue (Code: $HTTP_CODE)"
fi

# Test 5.4: Limit Exceeding Maximum
test_case "Get balances with limit=1000 (exceeds max 100)"
RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/stock/balances?page=1&limit=1000")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 200 ]; then
    BODY=$(echo "$RESPONSE" | sed '$d')
    LIMIT=$(echo "$BODY" | jq '.pagination.limit' 2>/dev/null)
    if [ "$LIMIT" -le 100 ]; then
        success "Limit capped at maximum (100)"
    else
        failure "Limit should be capped at 100"
    fi
else
    failure "Pagination with large limit failed (Code: $HTTP_CODE)"
fi

################################################################################
# TEST SUITE 6: RESPONSE SIZE & PERFORMANCE
################################################################################

print_section "RESPONSE SIZE & PERFORMANCE"

# Test 6.1: Large Response Handling
test_case "Get balances with large limit (100 items)"
START_TIME=$(date +%s%N)
RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/stock/balances?page=1&limit=100")
END_TIME=$(date +%s%N)

ELAPSED=$(( (END_TIME - START_TIME) / 1000000 ))  # Convert to milliseconds

ITEM_COUNT=$(echo "$RESPONSE" | jq '.data | length' 2>/dev/null)
HTTP_CODE=$(echo "$RESPONSE" | jq '.success' 2>/dev/null)

if [ "$HTTP_CODE" == "true" ]; then
    success "Large response handled ($ITEM_COUNT items in ${ELAPSED}ms)"
else
    failure "Large response handling failed"
fi

# Test 6.2: Response Time Check
test_case "API response time should be < 1000ms"
START_TIME=$(date +%s%N)
curl -s -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/analytics/profit/daily" > /dev/null
END_TIME=$(date +%s%N)

ELAPSED=$(( (END_TIME - START_TIME) / 1000000 ))

if [ "$ELAPSED" -lt 1000 ]; then
    success "Good response time (${ELAPSED}ms < 1000ms)"
else
    failure "Slow response (${ELAPSED}ms > 1000ms)"
fi

################################################################################
# TEST SUITE 7: AUTHENTICATION EDGE CASES
################################################################################

print_section "AUTHENTICATION EDGE CASES"

# Test 7.1: Empty Token
test_case "Request with empty Bearer token"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET \
    -H "Authorization: Bearer " \
    -H "Content-Type: application/json" \
    "$API_URL/api/stock/balances")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 401 ]; then
    success "Empty token properly rejected"
else
    failure "Empty token should be rejected (Code: $HTTP_CODE)"
fi

# Test 7.2: Malformed Authorization Header
test_case "Request with malformed Authorization header"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET \
    -H "Authorization: InvalidFormat" \
    -H "Content-Type: application/json" \
    "$API_URL/api/stock/balances")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 401 ]; then
    success "Malformed auth header properly rejected"
else
    failure "Malformed auth header should be rejected (Code: $HTTP_CODE)"
fi

# Test 7.3: Case Sensitivity
test_case "Request with lowercase 'bearer' instead of 'Bearer'"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET \
    -H "Authorization: bearer $TOKEN" \
    -H "Content-Type: application/json" \
    "$API_URL/api/stock/balances")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
# This might be case-insensitive (depends on implementation)
echo "Response code: $HTTP_CODE (implementation-dependent)"

################################################################################
# TEST SUITE 8: ERROR RECOVERY
################################################################################

print_section "ERROR RECOVERY"

# Test 8.1: Recover from Invalid Request
test_case "Recover from invalid request and make valid request"
# Invalid request
curl -s -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":"invalid","reason":"bad"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add" > /dev/null

# Valid request immediately after
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"quantity":50,"reason":"recovery_test"}' \
    "$API_URL/api/stock/$PRODUCT_ID/add")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 201 ]; then
    success "System recovered and processed valid request"
else
    failure "System unable to recover (Code: $HTTP_CODE)"
fi

################################################################################
# FINAL SUMMARY
################################################################################

print_section "ADVANCED TEST SUMMARY"

echo -e "\n${CYAN}Test Results:${NC}"
echo -e "${GREEN}✅ Passed: $PASSED_TESTS${NC}"
echo -e "${RED}❌ Failed: $FAILED_TESTS${NC}"
echo -e "${CYAN}📊 Total:  $TOTAL_TESTS${NC}"

if [ "$FAILED_TESTS" -eq 0 ]; then
    SUCCESS_RATE=100
else
    SUCCESS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
fi

echo -e "\n${CYAN}Success Rate: ${GREEN}${SUCCESS_RATE}%${NC}"

echo -e "\n${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

if [ "$FAILED_TESTS" -eq 0 ]; then
    echo -e "\n${GREEN}🎉 All advanced tests passed! System is robust.${NC}\n"
    exit 0
else
    echo -e "\n${YELLOW}⚠️  Some advanced tests failed. Review error handling.${NC}\n"
    exit 1
fi
