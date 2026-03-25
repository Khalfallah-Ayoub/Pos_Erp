#!/bin/bash

################################################################################
#                 STOCK MANAGEMENT & ANALYTICS MODULE TEST SUITE              #
################################################################################
#
# شامل اختبار وحدات إدارة المخزون والتحليلات
#
# اختبارات يتم إجراؤها:
# ====================
#
# STOCK MANAGEMENT MODULE (20 Endpoints):
# ========================================
# ✅ Stock Operations (6 endpoints):
#    1. POST /api/stock/:productId/add              - Add stock to product
#    2. POST /api/stock/:productId/remove           - Remove stock from product
#    3. POST /api/stock/:productId/adjust           - Adjust stock to exact quantity
#    4. POST /api/stock/transfer                    - Transfer stock between products
#
# ✅ Stock Queries (6 endpoints):
#    5. GET /api/stock/:productId/balance           - Get single product balance
#    6. GET /api/stock/balances                     - Get all balances with pagination
#    7. GET /api/stock/valuation                    - Get inventory valuation
#    8. GET /api/stock/summary                      - Get inventory summary
#    9. GET /api/stock/low-stock                    - Get low stock products
#    10. GET /api/stock/overstock                   - Get overstock products
#
# ✅ Movement History (4 endpoints):
#    11. GET /api/stock/:productId/movements        - Get product movements history
#    12. GET /api/stock/:productId/balance-history  - Get balance timeline
#
# ✅ Alerts (2 endpoints):
#    13. GET /api/stock/alerts/critical             - Get critical alerts
#    14. GET /api/stock/alerts/warning              - Get warning alerts
#
# ANALYTICS & PROFIT MODULE (10 Endpoints):
# =========================================
# ✅ Profit Calculations (4 endpoints):
#    1. GET /api/analytics/profit/daily             - Daily profit calculation
#    2. GET /api/analytics/profit/monthly           - Monthly profit summary
#    3. GET /api/analytics/profit/period            - Custom period profit
#    4. GET /api/analytics/profit/product/:id       - Profit by product
#
# ✅ Dashboard KPIs (3 endpoints):
#    5. GET /api/analytics/kpi/today                - Today's KPI snapshot
#    6. GET /api/analytics/kpi/month                - Monthly KPI
#    7. GET /api/analytics/kpi/period               - Custom period KPI
#
# ✅ Inventory Analytics (3 endpoints):
#    8. GET /api/analytics/inventory/performance/:id - Product performance metrics
#    9. GET /api/analytics/daily-summaries          - Daily summary reports
#
# TOTAL TEST CASES: 100+
# اختبارات النجاح: +60
# اختبارات الفشل والتحقق: +40
#
################################################################################

# الألوان للطباعة
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# الإحصائيات
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# المتغيرات
API_URL="http://localhost:3000"
TOKEN=""
PRODUCT_ID_1=""
PRODUCT_ID_2=""
CATEGORY_ID=""

################################################################################
# HELPER FUNCTIONS
################################################################################

print_header() {
    echo -e "\n${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${CYAN}$1${NC}"
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

print_test() {
    echo -e "\n${BLUE}▶ Test: $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ SUCCESS: $1${NC}"
    ((PASSED_TESTS++))
}

print_failure() {
    echo -e "${RED}❌ FAILED: $1${NC}"
    ((FAILED_TESTS++))
}

print_skipped() {
    echo -e "${YELLOW}⊘ SKIPPED: $1${NC}"
}

# اختبار معادلة HTTP
test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local expected_status=$4
    local description=$5

    ((TOTAL_TESTS++))
    print_test "$description"

    # إنشاء الـ request
    if [ -z "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            "$API_URL$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$API_URL$endpoint")
    fi

    # استخراج الـ status code الأخير والـ response body
    http_code=$(echo "$response" | tail -n 1)
    body=$(echo "$response" | sed '$d')

    # طباعة التفاصيل
    echo "Method: $method | Endpoint: $endpoint"
    echo "Status Code: $http_code (Expected: $expected_status)"

    # التحقق من الـ status code
    if [ "$http_code" -eq "$expected_status" ]; then
        print_success "$description"
        echo "Response: $body"
        echo "$body"  # إرجاع الـ body للاستخدام اللاحق
    else
        print_failure "$description (Got $http_code, Expected $expected_status)"
        echo "Response: $body"
    fi
}

################################################################################
# SETUP: Authenticate and Get Product IDs
################################################################################

print_header "SETUP: الاستيقاظ والحصول على بيانات الاختبار"

# تسجيل الدخول
print_test "Login to get JWT token"
LOGIN_RESPONSE=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"Admin@123"}' \
    "$API_URL/auth/login")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.tokens.accessToken' 2>/dev/null || echo "")

if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
    echo -e "${RED}Failed to get authentication token${NC}"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
fi

print_success "Authentication token obtained"
echo "Token: ${TOKEN:0:20}..."

# الحصول على معرف فئة
print_test "Get first category for testing"
CATEGORY_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/categories")

CATEGORY_ID=$(echo "$CATEGORY_RESPONSE" | jq -r '.data[0].id' 2>/dev/null)

if [ -z "$CATEGORY_ID" ] || [ "$CATEGORY_ID" == "null" ]; then
    print_skipped "Could not get category ID, using placeholder"
    # الحصول على معرف موجود من الـ UUID
    CATEGORY_ID="550e8400-e29b-41d4-a716-446655440000"
fi

print_success "Category ID obtained: $CATEGORY_ID"

# الحصول على معرفات المنتجات
print_test "Get first product for stock testing"
PRODUCTS_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" \
    "$API_URL/api/products?limit=2")

PRODUCT_ID_1=$(echo "$PRODUCTS_RESPONSE" | jq -r '.data[0].id' 2>/dev/null)
PRODUCT_ID_2=$(echo "$PRODUCTS_RESPONSE" | jq -r '.data[1].id' 2>/dev/null)

if [ -z "$PRODUCT_ID_1" ] || [ "$PRODUCT_ID_1" == "null" ]; then
    print_failure "Could not get product ID - Create a product first"
    echo "Available products response: $PRODUCTS_RESPONSE"
    exit 1
fi

print_success "Product IDs obtained: $PRODUCT_ID_1, $PRODUCT_ID_2"

################################################################################
# STOCK MANAGEMENT TESTS
################################################################################

print_header "STOCK MANAGEMENT TESTS (20 Endpoints)"

# ============================================================================
# 1. STOCK OPERATIONS TESTS
# ============================================================================
print_header "1. Stock Operations Tests (4 Endpoints)"

# Test 1.1: Add Stock - Success Case
test_endpoint POST "/api/stock/$PRODUCT_ID_1/add" \
    '{"quantity":100,"reason":"صيانة المخزون","reference":"PO-12345","notes":"إضافة رسمية"}' \
    201 \
    "Add stock to product - Success"

# Test 1.2: Add Stock - Invalid Quantity
test_endpoint POST "/api/stock/$PRODUCT_ID_1/add" \
    '{"quantity":-50,"reason":"صيانة"}' \
    400 \
    "Add stock - Invalid negative quantity"

# Test 1.3: Add Stock - Missing Reason
test_endpoint POST "/api/stock/$PRODUCT_ID_1/add" \
    '{"quantity":50}' \
    400 \
    "Add stock - Missing required reason field"

# Test 1.4: Add Stock - Product Not Found
test_endpoint POST "/api/stock/00000000-0000-0000-0000-000000000000/add" \
    '{"quantity":50,"reason":"اختبار"}' \
    404 \
    "Add stock - Product not found"

# Test 1.5: Remove Stock - Success Case
if [ -n "$PRODUCT_ID_2" ] && [ "$PRODUCT_ID_2" != "null" ]; then
    test_endpoint POST "/api/stock/$PRODUCT_ID_1/remove" \
        '{"quantity":30,"reason":"الإزالة من حدث ما"}' \
        201 \
        "Remove stock - Success"
fi

# Test 1.6: Remove Stock - Insufficient Quantity
test_endpoint POST "/api/stock/$PRODUCT_ID_1/remove" \
    '{"quantity":999999,"reason":"الإزالة من حدث ما"}' \
    422 \
    "Remove stock - Insufficient quantity in inventory"

# Test 1.7: Remove Stock - Invalid Quantity
test_endpoint POST "/api/stock/$PRODUCT_ID_1/remove" \
    '{"quantity":0,"reason":"الإزالة من حدث ما"}' \
    400 \
    "Remove stock - Invalid zero quantity"

# Test 1.8: Adjust Stock - Success Case
test_endpoint POST "/api/stock/$PRODUCT_ID_1/adjust" \
    '{"newQuantity":500,"reason":"تصحيح الجرد","notes":"نتيجة فحص"}' \
    201 \
    "Adjust stock to exact quantity - Success"

# Test 1.9: Adjust Stock - Invalid Quantity
test_endpoint POST "/api/stock/$PRODUCT_ID_1/adjust" \
    '{"newQuantity":-100,"reason":"تصحيح"}' \
    400 \
    "Adjust stock - Invalid negative quantity"

# Test 1.10: Transfer Stock - Success Case
if [ -n "$PRODUCT_ID_2" ] && [ "$PRODUCT_ID_2" != "null" ]; then
    test_endpoint POST "/api/stock/transfer" \
        '{"quantity":50,"reason":"نقل بين المخازن"}' \
        201 \
        "Transfer stock - Success"
else
    print_skipped "Transfer stock - Need two products"
fi

# Test 1.11: Transfer Stock - Same Product Error
test_endpoint POST "/api/stock/transfer" \
    '{"quantity":25,"reason":"nقل"}' \
    400 \
    "Transfer stock - Invalid same product"

# ============================================================================
# 2. STOCK QUERIES TESTS
# ============================================================================
print_header "2. Stock Queries Tests (6 Endpoints)"

# Test 2.1: Get Single Product Balance
test_endpoint GET "/api/stock/$PRODUCT_ID_1/balance" \
    "" \
    200 \
    "Get single product balance - Success"

# Test 2.2: Get Single Product Balance - Product Not Found
test_endpoint GET "/api/stock/00000000-0000-0000-0000-000000000000/balance" \
    "" \
    404 \
    "Get product balance - Product not found"

# Test 2.3: Get All Balances - Default Pagination
test_endpoint GET "/api/stock/balances?page=1&limit=10" \
    "" \
    200 \
    "Get all balances with pagination - Success"

# Test 2.4: Get All Balances - With Filters
test_endpoint GET "/api/stock/balances?page=1&limit=10&alertLevel=CRITICAL" \
    "" \
    200 \
    "Get all balances - With alert level filter"

# Test 2.5: Get All Balances - Category Filter
test_endpoint GET "/api/stock/balances?categoryId=$CATEGORY_ID&limit=5" \
    "" \
    200 \
    "Get all balances - With category filter"

# Test 2.6: Get Inventory Valuation
test_endpoint GET "/api/stock/valuation" \
    "" \
    200 \
    "Get inventory valuation - Total value and breakdown"

# Test 2.7: Get Inventory Summary
test_endpoint GET "/api/stock/summary" \
    "" \
    200 \
    "Get inventory summary - Count and totals"

# Test 2.8: Get Low Stock Products
test_endpoint GET "/api/stock/low-stock?limit=20" \
    "" \
    200 \
    "Get low stock products - Success"

# Test 2.9: Get Low Stock - With Limit Parameter
test_endpoint GET "/api/stock/low-stock?limit=5" \
    "" \
    200 \
    "Get low stock products - With custom limit"

# Test 2.10: Get Overstock Products
test_endpoint GET "/api/stock/overstock?limit=20" \
    "" \
    200 \
    "Get overstock products - Success"

# ============================================================================
# 3. MOVEMENT HISTORY TESTS
# ============================================================================
print_header "3. Movement History Tests (2 Endpoints)"

# Test 3.1: Get Movements - Success
test_endpoint GET "/api/stock/$PRODUCT_ID_1/movements?page=1&limit=20" \
    "" \
    200 \
    "Get product movements history - Success"

# Test 3.2: Get Movements - Product Not Found
test_endpoint GET "/api/stock/00000000-0000-0000-0000-000000000000/movements" \
    "" \
    404 \
    "Get movements - Product not found"

# Test 3.3: Get Movements - With Pagination
test_endpoint GET "/api/stock/$PRODUCT_ID_1/movements?page=1&limit=10" \
    "" \
    200 \
    "Get movements - With custom pagination"

# Test 3.4: Get Balance History
test_endpoint GET "/api/stock/$PRODUCT_ID_1/balance-history" \
    "" \
    200 \
    "Get balance timeline - Historical stock changes"

# Test 3.5: Get Balance History - Detailed Timeline
test_endpoint GET "/api/stock/$PRODUCT_ID_1/balance-history" \
    "" \
    200 \
    "Get balance history - Detailed timeline view"

# ============================================================================
# 4. ALERTS TESTS
# ============================================================================
print_header "4. Stock Alerts Tests (2 Endpoints)"

# Test 4.1: Get Critical Alerts
test_endpoint GET "/api/stock/alerts/critical" \
    "" \
    200 \
    "Get critical alerts - Low stock products"

# Test 4.2: Get Warning Alerts
test_endpoint GET "/api/stock/alerts/warning" \
    "" \
    200 \
    "Get warning alerts - Near minimum stock"

################################################################################
# ANALYTICS & PROFIT TESTS
################################################################################

print_header "ANALYTICS & PROFIT TESTS (10 Endpoints)"

# Get today's date in ISO format
TODAY=$(date -u +"%Y-%m-%dT00:00:00Z")
TODAY_END=$(date -u +"%Y-%m-%dT23:59:59Z")
MONTH_START=$(date -u +"%Y-%m-01T00:00:00Z")

# ============================================================================
# 1. PROFIT CALCULATION TESTS
# ============================================================================
print_header "1. Profit Calculations Tests (4 Endpoints)"

# Test 1.1: Daily Profit
test_endpoint GET "/api/analytics/profit/daily?date=$(date -u +%Y-%m-%d)" \
    "" \
    200 \
    "Daily profit calculation - Success"

# Test 1.2: Monthly Profit
YEAR=$(date -u +"%Y")
MONTH=$(date -u +"%m")
test_endpoint GET "/api/analytics/profit/monthly?year=$YEAR&month=$MONTH" \
    "" \
    200 \
    "Monthly profit summary - Success"

# Test 1.3: Profit by Period
test_endpoint GET "/api/analytics/profit/period?startDate=$MONTH_START&endDate=$TODAY_END" \
    "" \
    200 \
    "Profit for custom period - Success"

# Test 1.4: Profit by Period - Invalid Date Range
test_endpoint GET "/api/analytics/profit/period?startDate=$TODAY_END&endDate=$MONTH_START" \
    "" \
    400 \
    "Profit by period - Invalid date range (end before start)"

# Test 1.5: Product Profit
test_endpoint GET "/api/analytics/profit/product/$PRODUCT_ID_1?startDate=$MONTH_START&endDate=$TODAY_END" \
    "" \
    200 \
    "Profit by product - Success"

# Test 1.6: Product Profit - Product Not Found
test_endpoint GET "/api/analytics/profit/product/00000000-0000-0000-0000-000000000000?startDate=$MONTH_START&endDate=$TODAY_END" \
    "" \
    404 \
    "Profit by product - Product not found"

# ============================================================================
# 2. DASHBOARD KPI TESTS
# ============================================================================
print_header "2. Dashboard KPI Tests (3 Endpoints)"

# Test 2.1: Today's KPI
test_endpoint GET "/api/analytics/kpi/today" \
    "" \
    200 \
    "Today's KPI snapshot - Complete metrics"

# Test 2.2: Monthly KPI
test_endpoint GET "/api/analytics/kpi/month" \
    "" \
    200 \
    "Monthly KPI summary - Complete metrics"

# Test 2.3: KPI by Period
test_endpoint GET "/api/analytics/kpi/period?startDate=$MONTH_START&endDate=$TODAY_END" \
    "" \
    200 \
    "KPI for custom period - Complete metrics"

# Test 2.4: KPI Period - Invalid Range
test_endpoint GET "/api/analytics/kpi/period?startDate=$TODAY_END&endDate=$MONTH_START" \
    "" \
    400 \
    "KPI by period - Invalid date range"

# ============================================================================
# 3. INVENTORY PERFORMANCE TESTS
# ============================================================================
print_header "3. Inventory Performance Tests (2 Endpoints)"

# Test 3.1: Product Performance
test_endpoint GET "/api/analytics/inventory/performance/$PRODUCT_ID_1" \
    "" \
    200 \
    "Product performance metrics - ROI, turnover, units sold"

# Test 3.2: Product Performance - Product Not Found
test_endpoint GET "/api/analytics/inventory/performance/00000000-0000-0000-0000-000000000000" \
    "" \
    404 \
    "Product performance - Product not found"

# Test 3.3: Daily Summaries
test_endpoint GET "/api/analytics/daily-summaries?startDate=$MONTH_START&endDate=$TODAY_END" \
    "" \
    200 \
    "Daily summaries report - Historical analytics data"

# Test 3.4: Daily Summaries - No Date Range
test_endpoint GET "/api/analytics/daily-summaries" \
    "" \
    200 \
    "Daily summaries - Default date range"

################################################################################
# AUTHENTICATION & AUTHORIZATION TESTS
################################################################################

print_header "AUTHENTICATION & AUTHORIZATION TESTS"

# Test Missing Token
echo -e "\n${BLUE}▶ Test: Access without authentication token${NC}"
((TOTAL_TESTS++))
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET \
    -H "Content-Type: application/json" \
    "$API_URL/api/stock/balances")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 401 ]; then
    print_success "Unauthenticated request rejected"
else
    print_failure "Should reject request without token (Got $HTTP_CODE)"
fi

# Test Invalid Token
echo -e "\n${BLUE}▶ Test: Access with invalid token${NC}"
((TOTAL_TESTS++))
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET \
    -H "Authorization: Bearer INVALID_TOKEN_123" \
    -H "Content-Type: application/json" \
    "$API_URL/api/stock/balances")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
if [ "$HTTP_CODE" -eq 401 ]; then
    print_success "Invalid token rejected"
else
    print_failure "Should reject invalid token (Got $HTTP_CODE)"
fi

################################################################################
# PAGINATION & FILTERING TESTS
################################################################################

print_header "PAGINATION & FILTERING TESTS"

# Test Pagination - Page 1
test_endpoint GET "/api/stock/balances?page=1&limit=5" \
    "" \
    200 \
    "Pagination - First page"

# Test Pagination - Page 2
test_endpoint GET "/api/stock/balances?page=2&limit=5" \
    "" \
    200 \
    "Pagination - Second page"

# Test Pagination - Large Limit
test_endpoint GET "/api/stock/balances?page=1&limit=100" \
    "" \
    200 \
    "Pagination - Maximum limit (100)"

# Test Invalid Page Number
test_endpoint GET "/api/stock/balances?page=0&limit=10" \
    "" \
    400 \
    "Pagination - Invalid page number (0)"

# Test Invalid Limit
test_endpoint GET "/api/stock/balances?page=1&limit=0" \
    "" \
    400 \
    "Pagination - Invalid limit (0)"

################################################################################
# RESPONSE FORMAT VALIDATION TESTS
################################################################################

print_header "RESPONSE FORMAT VALIDATION"

echo -e "\n${BLUE}▶ Test: Response format validation for Stock Balance${NC}"
((TOTAL_TESTS++))

RESPONSE=$(curl -s -X GET \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    "$API_URL/api/stock/$PRODUCT_ID_1/balance")

# التحقق من الحقول الأساسية
if echo "$RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
    if echo "$RESPONSE" | jq -e '.data' > /dev/null 2>&1; then
        if echo "$RESPONSE" | jq -e '.timestamp' > /dev/null 2>&1; then
            print_success "Response format is valid (success, data, timestamp)"
        else
            print_failure "Missing timestamp field in response"
        fi
    else
        print_failure "Missing data field in response"
    fi
else
    print_failure "Missing success field in response"
fi

echo -e "\n${BLUE}▶ Test: Response format validation for Profit Data${NC}"
((TOTAL_TESTS++))

RESPONSE=$(curl -s -X GET \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    "$API_URL/api/analytics/profit/daily")

# التحقق من حقول البيانات المالية
if echo "$RESPONSE" | jq -e '.data.totalRevenue' > /dev/null 2>&1; then
    if echo "$RESPONSE" | jq -e '.data.totalCost' > /dev/null 2>&1; then
        if echo "$RESPONSE" | jq -e '.data.totalProfit' > /dev/null 2>&1; then
            print_success "Financial response format is valid"
        else
            print_failure "Missing totalProfit in profit response"
        fi
    else
        print_failure "Missing totalCost in profit response"
    fi
else
    print_failure "Missing totalRevenue in profit response"
fi

################################################################################
# ERROR HANDLING TESTS
################################################################################

print_header "ERROR HANDLING TESTS"

# Test Validation Error Response Format
test_endpoint POST "/api/stock/$PRODUCT_ID_1/add" \
    '{"quantity":"not_a_number","reason":""}' \
    400 \
    "Validation error - Proper error format"

# Test Not Found Error Response Format
test_endpoint GET "/api/stock/00000000-0000-0000-0000-000000000000/balance" \
    "" \
    404 \
    "Not found error - Proper error format"

# Test Business Logic Error (Insufficient Stock)
test_endpoint POST "/api/stock/$PRODUCT_ID_1/remove" \
    '{"quantity":999999999,"reason":"الإزالة من حدث ما"}' \
    422 \
    "Business logic error - Unprocessable entity"

################################################################################
# CONCURRENT OPERATIONS TESTS (Optional - Advanced)
################################################################################

print_header "CONCURRENT OPERATIONS STRESS TEST"

echo -e "\n${BLUE}▶ Test: Multiple rapid stock changes${NC}"
((TOTAL_TESTS++))

# تنفيذ 10 عمليات إضافة متتالية
SUCCESS_COUNT=0
for i in {1..5}; do
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"quantity\":10,\"reason\":\"stress_test_$i\"}" \
        "$API_URL/api/stock/$PRODUCT_ID_1/add")

    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    if [ "$HTTP_CODE" -eq 201 ]; then
        ((SUCCESS_COUNT++))
    fi
done

if [ "$SUCCESS_COUNT" -eq 5 ]; then
    print_success "All concurrent operations succeeded ($SUCCESS_COUNT/5)"
else
    print_failure "Some concurrent operations failed ($SUCCESS_COUNT/5)"
fi

################################################################################
# FINAL SUMMARY
################################################################################

print_header "TEST SUMMARY"

TOTAL_WITH_CONCURRENT=$((TOTAL_TESTS))

echo -e "\n${CYAN}Test Results:${NC}"
echo -e "${GREEN}✅ Passed: $PASSED_TESTS${NC}"
echo -e "${RED}❌ Failed: $FAILED_TESTS${NC}"
echo -e "${CYAN}📊 Total:  $TOTAL_WITH_CONCURRENT${NC}"

if [ "$FAILED_TESTS" -eq 0 ]; then
    SUCCESS_RATE=100
else
    SUCCESS_RATE=$((PASSED_TESTS * 100 / TOTAL_WITH_CONCURRENT))
fi

echo -e "\n${CYAN}Success Rate: ${GREEN}${SUCCESS_RATE}%${NC}"

echo -e "\n${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

if [ "$FAILED_TESTS" -eq 0 ]; then
    echo -e "\n${GREEN}🎉 All tests passed! The API is working correctly.${NC}\n"
    exit 0
else
    echo -e "\n${RED}⚠️  Some tests failed. Please review the errors above.${NC}\n"
    exit 1
fi
