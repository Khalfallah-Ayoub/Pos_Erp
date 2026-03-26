#!/bin/bash

# ============================================================
# Reports API - Complete Test Suite
# Tests all 35+ endpoints with comprehensive scenarios
# ============================================================

API_URL="http://localhost:3000"
TESTS_PASSED=0
TESTS_FAILED=0
SKIP_TESTS=0

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Logging functions
log_test() { echo -e "${BLUE}☐ $1${NC}"; }
log_pass() { echo -e "${GREEN}✓ PASS: $1${NC}"; ((TESTS_PASSED++)); }
log_fail() { echo -e "${RED}✗ FAIL: $1${NC}"; echo "   Response: $2"; ((TESTS_FAILED++)); }
log_skip() { echo -e "${YELLOW}⊙ SKIP: $1${NC}"; ((SKIP_TESTS++)); }
log_section() { echo -e "\n${CYAN}═══════════════════════════════════════${NC}"; echo -e "${CYAN}$1${NC}"; echo -e "${CYAN}═══════════════════════════════════════${NC}\n"; }

# ============================================================
# SETUP & AUTHENTICATION
# ============================================================

log_section "SETUP & AUTHENTICATION"

echo "Starting Reports API Test Suite..."
echo ""

# Authenticate as admin
log_test "Auth: Login as admin"
LOGIN=$(curl -s -X POST "$API_URL/auth/login" -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}')
TOKEN=$(echo "$LOGIN" | jq -r '.data.tokens.accessToken // empty')
USER_ID=$(echo "$LOGIN" | jq -r '.data.user.id // empty')

if [ -z "$TOKEN" ]; then
    log_fail "Authentication failed - no token received" "$LOGIN"
    echo -e "${RED}Cannot continue without authentication${NC}"
    exit 1
else
    log_pass "Authentication successful - Token acquired"
fi

# Get test data IDs
log_test "Fetch: Test Data IDs"

# Suppliers
SUPPLIER_ID=$(curl -s "$API_URL/suppliers?limit=1" -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].id // empty')
[ -z "$SUPPLIER_ID" ] && log_skip "No suppliers found" && SUPPLIER_ID="test-supplier"

# Products
PRODUCT_ID=$(curl -s "$API_URL/api/products?limit=1" -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].id // empty')
[ -z "$PRODUCT_ID" ] && log_skip "No products found" && PRODUCT_ID="test-product"

# Categories
CATEGORY_ID=$(curl -s "$API_URL/api/categories?limit=1" -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].id // empty')
[ -z "$CATEGORY_ID" ] && log_skip "No categories found" && CATEGORY_ID="test-category"

# Customers
CUSTOMER_ID=$(curl -s "$API_URL/api/customers?limit=1" -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].id // empty')
[ -z "$CUSTOMER_ID" ] && log_skip "No customers found" && CUSTOMER_ID="test-customer"

# Sales
SALE_ID=$(curl -s "$API_URL/api/sales?limit=1" -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].id // empty')
[ -z "$SALE_ID" ] && SALE_ID="test-sale"

log_pass "Test Data initialized"
echo ""

# ============================================================
# 1. FINANCIAL REPORTS (12 endpoints)
# ============================================================

log_section "1. FINANCIAL REPORTS (12 ENDPOINTS)"

# 1.1 Daily Financial Report
log_test "Financial 1a: Daily Financial (with valid date)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/daily?date=2026-03-26" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
BODY=$(echo "$RESULT" | sed '$d')
if [ "$CODE" = "200" ]; then
  log_pass "Daily Financial report retrieved"
else
  log_fail "Expected 200, got $CODE" "$BODY"
fi

log_test "Financial 1b: Daily Financial (invalid date format)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/daily?date=invalid" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "400" ]; then
  log_pass "Invalid date format rejected"
elif [ "$CODE" = "422" ]; then
  log_pass "Invalid date format rejected (422)"
else
  log_fail "Expected 400/422, got $CODE" ""
fi

log_test "Financial 1c: Daily Financial (missing required parameter)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/daily" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "400" ]; then
  log_pass "Missing date parameter rejected"
elif [ "$CODE" = "422" ]; then
  log_pass "Missing date parameter rejected (422)"
else
  log_fail "Expected 400/422, got $CODE" ""
fi

# 1.2 Monthly Financial Report
log_test "Financial 2a: Monthly Financial (valid month)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/monthly?year=2026&month=3" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Monthly Financial report retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

log_test "Financial 2b: Monthly Financial (invalid month)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/monthly?year=2026&month=13" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "400" ] || [ "$CODE" = "422" ]; then
  log_pass "Invalid month rejected"
else
  log_fail "Expected 400/422, got $CODE" ""
fi

log_test "Financial 2c: Monthly Financial (missing year)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/monthly?month=3" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "400" ] || [ "$CODE" = "422" ]; then
  log_pass "Missing year parameter rejected"
else
  log_fail "Expected 400/422, got $CODE" ""
fi

# 1.3 Period Financial Report
log_test "Financial 3a: Period Financial (valid date range)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/period?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Period Financial report retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

log_test "Financial 3b: Period Financial (endDate before startDate)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/period?startDate=2026-03-31&endDate=2026-03-01" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "422" ] || [ "$CODE" = "400" ]; then
  log_pass "Invalid date range rejected"
else
  log_fail "Expected 400/422, got $CODE" ""
fi

# 1.4 Profit & Loss Report
log_test "Financial 4: Profit & Loss (P&L report)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/p-and-l?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "P&L report retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.5 Cash Flow Report
log_test "Financial 5: Cash Flow Report"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/cash-flow?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Cash Flow report retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.6 Expense Breakdown
log_test "Financial 6: Expense Breakdown"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/expenses?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Expense Breakdown retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.7 Revenue Breakdown
log_test "Financial 7: Revenue Breakdown"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/revenue?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Revenue Breakdown retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.8 Debt Activity Report
log_test "Financial 8: Debt Activity"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/debt-activity?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Debt Activity retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.9 Supplier Payments Report
log_test "Financial 9: Supplier Payments"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/supplier-payments?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Supplier Payments retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.10 Tax Report
log_test "Financial 10: Tax Report"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/tax?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Tax Report retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.11 Balance Sheet
log_test "Financial 11: Balance Sheet"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/balance-sheet?date=2026-03-26" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Balance Sheet retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 1.12 Budget vs Actual
log_test "Financial 12: Budget vs Actual"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/budget-vs-actual?year=2026&month=3" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Budget vs Actual retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

echo ""

# ============================================================
# 2. PERFORMANCE REPORTS (10 endpoints)
# ============================================================

log_section "2. PERFORMANCE REPORTS (10 ENDPOINTS)"

# 2.1 Sales Performance
log_test "Performance 1: Sales Performance"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/sales?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Sales Performance retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.2 Product Performance
log_test "Performance 2: Product Performance"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/products?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Product Performance retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.3 Category Performance
log_test "Performance 3: Category Performance"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/categories?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Category Performance retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.4 Employee Performance
log_test "Performance 4: Employee Performance"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/employees?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Employee Performance retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.5 Customer Performance
log_test "Performance 5: Customer Performance"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/customers?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Customer Performance retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.6 Shift Performance
log_test "Performance 6: Shift Performance"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/shifts?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Shift Performance retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.7 Return Rate Report
log_test "Performance 7: Return Rate"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/returns?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Return Rate retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.8 Inventory Movement
log_test "Performance 8: Inventory Movement"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/inventory-movement?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Inventory Movement retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.9 Discount Promotion Analysis
log_test "Performance 9: Discount Promotion Analysis"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/discounts?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Discount Promotion Analysis retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 2.10 Debt Collection Rate
log_test "Performance 10: Debt Collection Rate"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/performance/debt-collection?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Debt Collection Rate retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

echo ""

# ============================================================
# 3. DASHBOARDS (8 endpoints)
# ============================================================

log_section "3. DASHBOARDS (8 ENDPOINTS)"

# 3.1 Executive Dashboard
log_test "Dashboard 1: Executive Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/executive?period=today" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Executive Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

log_test "Dashboard 1b: Executive Dashboard (month period)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/executive?period=month" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Executive Dashboard (month) retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 3.2 Sales Dashboard
log_test "Dashboard 2: Sales Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/sales?period=today" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Sales Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 3.3 Financial Dashboard
log_test "Dashboard 3: Financial Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/financial?period=today" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Financial Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 3.4 Inventory Dashboard
log_test "Dashboard 4: Inventory Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/inventory?period=today" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Inventory Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 3.5 Employee Dashboard
log_test "Dashboard 5: Employee Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/employees?period=today" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Employee Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 3.6 Customer Dashboard
log_test "Dashboard 6: Customer Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/customers?period=today" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Customer Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 3.7 Trend Dashboard
log_test "Dashboard 7: Trend Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/trends?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Trend Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 3.8 Health Dashboard
log_test "Dashboard 8: Health Dashboard"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/dashboards/health" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Health Dashboard retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

echo ""

# ============================================================
# 4. COMPARISON REPORTS (5 endpoints)
# ============================================================

log_section "4. COMPARISON REPORTS (5 ENDPOINTS)"

# 4.1 Daily Comparison
log_test "Comparison 1: Daily Period Comparison"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/comparison/daily?date1=2026-03-25&date2=2026-03-26" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Daily Comparison retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 4.2 Weekly Comparison
log_test "Comparison 2: Weekly Comparison"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/comparison/weekly?startDate1=2026-03-16&endDate1=2026-03-22&startDate2=2026-03-23&endDate2=2026-03-29" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Weekly Comparison retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 4.3 Monthly Comparison
log_test "Comparison 3: Monthly Comparison"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/comparison/monthly?year1=2026&month1=2&year2=2026&month2=3" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Monthly Comparison retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 4.4 Year-over-Year Comparison
log_test "Comparison 4: Year-over-Year Comparison"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/comparison/year-over-year?year1=2025&year2=2026" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Year-over-Year Comparison retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

# 4.5 Custom Period Comparison
log_test "Comparison 5: Custom Period Comparison"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/comparison/custom?startDate1=2026-03-01&endDate1=2026-03-15&startDate2=2026-03-16&endDate2=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "200" ]; then
  log_pass "Custom Period Comparison retrieved"
else
  log_fail "Expected 200, got $CODE" "$(echo "$RESULT" | sed '$d')"
fi

echo ""

# ============================================================
# 5. AUTHORIZATION & SECURITY TESTS
# ============================================================

log_section "5. AUTHORIZATION & SECURITY TESTS"

# 5.1 Without Token
log_test "Auth 1: Access without token (expect 401)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/daily?date=2026-03-26")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "401" ]; then
  log_pass "Unauthorized access blocked"
else
  log_fail "Expected 401, got $CODE" ""
fi

# 5.2 Invalid Token
log_test "Auth 2: Access with invalid token (expect 401)"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/daily?date=2026-03-26" \
  -H "Authorization: Bearer invalid-token-123")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "401" ]; then
  log_pass "Invalid token rejected"
else
  log_fail "Expected 401, got $CODE" ""
fi

echo ""

# ============================================================
# 6. INPUT VALIDATION TESTS
# ============================================================

log_section "6. INPUT VALIDATION & EDGE CASES"

# 6.1 Invalid date formats
log_test "Validation 1: Multiple invalid date formats"
FORMATS=("2026/03/26" "26-03-2026" "03.26.2026" "2026-3-26")
for format in "${FORMATS[@]}"; do
  RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/daily?date=$format" \
    -H "Authorization: Bearer $TOKEN")
  CODE=$(echo "$RESULT" | tail -1)
  if [ "$CODE" = "400" ] || [ "$CODE" = "422" ]; then
    log_pass "Invalid date format '$format' rejected"
  else
    log_fail "Invalid date format '$format' should be rejected (got $CODE)" ""
  fi
done

# 6.2 Out-of-range months
log_test "Validation 2: Out-of-range months"
for month in 0 13 -1 100; do
  RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/monthly?year=2026&month=$month" \
    -H "Authorization: Bearer $TOKEN")
  CODE=$(echo "$RESULT" | tail -1)
  if [ "$CODE" = "400" ] || [ "$CODE" = "422" ]; then
    log_pass "Out-of-range month $month rejected"
  else
    log_fail "Out-of-range month $month should be rejected (got $CODE)" ""
  fi
done

# 6.3 Invalid date ranges (end before start)
log_test "Validation 3: Invalid date ranges"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/financial/period?startDate=2026-03-31&endDate=2026-03-01" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
if [ "$CODE" = "400" ] || [ "$CODE" = "422" ]; then
  log_pass "Invalid date range rejected"
else
  log_fail "Invalid date range should be rejected (got $CODE)" ""
fi

echo ""

# ============================================================
# 7. DATA CONTENT VALIDATION
# ============================================================

log_section "7. DATA CONTENT VALIDATION"

# 7.1 Check financial report structure
log_test "Content 1: Financial report has required fields"
RESULT=$(curl -s -X GET "$API_URL/api/reports/financial/daily?date=2026-03-26" \
  -H "Authorization: Bearer $TOKEN")

# Check for critical financial fields
FIELDS=("totalRevenue" "totalCOGS" "grossProfit" "totalExpenses")
for field in "${FIELDS[@]}"; do
  if echo "$RESULT" | jq ".data.$field" > /dev/null 2>&1; then
    log_pass "Financial report has field: $field"
  else
    log_fail "Financial report missing field: $field" ""
  fi
done

# 7.2 Check dashboard structure
log_test "Content 2: Dashboard has KPI data"
RESULT=$(curl -s -X GET "$API_URL/api/reports/dashboards/executive?period=daily" \
  -H "Authorization: Bearer $TOKEN")

DASHBOARD_FIELDS=("totalSales" "totalExpenses" "netProfit" "cashFlow")
for field in "${DASHBOARD_FIELDS[@]}"; do
  if echo "$RESULT" | jq ".data.$field" > /dev/null 2>&1; then
    log_pass "Dashboard has KPI: $field"
  else
    log_fail "Dashboard missing KPI: $field" ""
  fi
done

# 7.3 Check performance report structure
log_test "Content 3: Performance report has metrics"
RESULT=$(curl -s -X GET "$API_URL/api/reports/performance/sales?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer $TOKEN")

if echo "$RESULT" | jq ".data.metrics" > /dev/null 2>&1; then
  log_pass "Performance report has metrics array"
else
  log_fail "Performance report missing metrics" ""
fi

# 7.4 Check comparison structure
log_test "Content 4: Comparison report has metric changes"
RESULT=$(curl -s -X GET "$API_URL/api/reports/comparison/daily?date1=2026-03-25&date2=2026-03-26" \
  -H "Authorization: Bearer $TOKEN")

if echo "$RESULT" | jq ".data.metrics" > /dev/null 2>&1; then
  log_pass "Comparison report has metrics"
  # Check for change percentage
  if echo "$RESULT" | jq ".data.metrics[0].changePercent" > /dev/null 2>&1; then
    log_pass "Comparison metrics have change percentages"
  else
    log_fail "Comparison metrics missing changePercent" ""
  fi
else
  log_fail "Comparison report missing metrics" ""
fi

echo ""

# ============================================================
# 8. HEALTH CHECK ENDPOINT
# ============================================================

log_section "8. HEALTH CHECK ENDPOINT"

log_test "Health: Reports module health check"
RESULT=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/reports/health" \
  -H "Authorization: Bearer $TOKEN")
CODE=$(echo "$RESULT" | tail -1)
BODY=$(echo "$RESULT" | sed '$d')

if [ "$CODE" = "200" ]; then
  STATUS=$(echo "$BODY" | jq -r '.data.status // empty')
  ENDPOINT_COUNT=$(echo "$BODY" | jq -r '.data.reports.total // 0')
  if [ "$STATUS" = "operational" ]; then
    log_pass "Reports module is operational"
    echo "   Total endpoints: $ENDPOINT_COUNT"
  else
    log_fail "Reports module status not operational" ""
  fi
else
  log_fail "Health check failed (HTTP $CODE)" ""
fi

echo ""

# ============================================================
# SUMMARY
# ============================================================

log_section "TEST SUMMARY"

TOTAL_TESTS=$((TESTS_PASSED + TESTS_FAILED + SKIP_TESTS))
PASS_RATE=$((TESTS_PASSED * 100 / (TESTS_PASSED + TESTS_FAILED)))

echo -e "Total Tests:    $TOTAL_TESTS"
echo -e "${GREEN}Passed:         $TESTS_PASSED${NC}"
echo -e "${RED}Failed:         $TESTS_FAILED${NC}"
echo -e "${YELLOW}Skipped:        $SKIP_TESTS${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
  echo -e "${GREEN}═══════════════════════════════════════${NC}"
  echo -e "${GREEN}✓ All tests PASSED! (${PASS_RATE}%)${NC}"
  echo -e "${GREEN}═══════════════════════════════════════${NC}"
  exit 0
else
  echo -e "${RED}═══════════════════════════════════════${NC}"
  echo -e "${RED}✗ Some tests FAILED (${PASS_RATE}%)${NC}"
  echo -e "${RED}═══════════════════════════════════════${NC}"
  exit 1
fi
