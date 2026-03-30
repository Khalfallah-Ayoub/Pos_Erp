#!/bin/bash

# API Integration Test Script
# Run this script after starting the backend server

BASE_URL="http://localhost:3000"
TOKEN=""

echo "🔍 Testing Howchat POS API Integration"
echo "======================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Helper function
test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local expected_status=$4
    local description=$5

    if [ -n "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $TOKEN" \
            -d "$data" \
            "$BASE_URL$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $TOKEN" \
            "$BASE_URL$endpoint")
    fi

    status_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')

    if [ "$status_code" -eq "$expected_status" ]; then
        echo -e "${GREEN}✓${NC} $description (Status: $status_code)"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $description (Expected: $expected_status, Got: $status_code)"
        ((FAILED++))
    fi
}

echo "1. Authentication Tests"
echo "-----------------------"

# Login
response=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"Admin@123"}' \
    "$BASE_URL/auth/login")

status_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$status_code" -eq 200 ]; then
    TOKEN=$(echo "$body" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
    if [ -n "$TOKEN" ]; then
        echo -e "${GREEN}✓${NC} Login successful"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} Login failed - No token received"
        ((FAILED++))
        exit 1
    fi
else
    echo -e "${RED}✗${NC} Login failed (Status: $status_code)"
    ((FAILED++))
    exit 1
fi

# Get current user
test_endpoint "GET" "/auth/me" "" 200 "Get current user"

echo ""
echo "2. Products Tests"
echo "-----------------"

test_endpoint "GET" "/api/products" "" 200 "Get all products"
test_endpoint "GET" "/api/products?page=1&limit=10" "" 200 "Get products with pagination"

echo ""
echo "3. Categories Tests"
echo "-------------------"

test_endpoint "GET" "/api/categories" "" 200 "Get all categories"
test_endpoint "GET" "/api/categories/tree" "" 200 "Get category tree"

echo ""
echo "4. Stock Management Tests"
echo "-------------------------"

test_endpoint "GET" "/api/stock/balances" "" 200 "Get stock balances"
test_endpoint "GET" "/api/stock/low-stock" "" 200 "Get low stock items"
test_endpoint "GET" "/api/stock/summary" "" 200 "Get stock summary"

echo ""
echo "5. Customers Tests"
echo "------------------"

test_endpoint "GET" "/api/customers" "" 200 "Get all customers"
test_endpoint "GET" "/api/customers/statistics" "" 200 "Get customer statistics"

echo ""
echo "6. Sales Tests"
echo "--------------"

test_endpoint "GET" "/api/sales" "" 200 "Get all sales"
test_endpoint "GET" "/api/sales/statistics" "" 200 "Get sales statistics"

echo ""
echo "7. Analytics Tests"
echo "------------------"

test_endpoint "GET" "/api/analytics/kpi/today" "" 200 "Get today's KPIs"

echo ""
echo "8. Suppliers Tests"
echo "------------------"

test_endpoint "GET" "/suppliers" "" 200 "Get all suppliers"
test_endpoint "GET" "/suppliers/active" "" 200 "Get active suppliers"
test_endpoint "GET" "/suppliers/statistics" "" 200 "Get supplier statistics"

echo ""
echo "======================================="
echo "Test Results"
echo "======================================="
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}Some tests failed.${NC}"
    exit 1
fi
