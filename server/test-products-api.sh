#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0
TOTAL=0

# API BASE URL
API_URL="http://localhost:3000"

# Test function
test_endpoint() {
  local test_name=$1
  local method=$2
  local endpoint=$3
  local data=$4
  local expected_status=$5

  TOTAL=$((TOTAL + 1))

  # Make request
  if [ "$method" == "GET" ]; then
    response=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $TOKEN" "$API_URL$endpoint")
  else
    response=$(curl -s -w "\n%{http_code}" -X $method \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d "$data" \
      "$API_URL$endpoint")
  fi

  # Extract status code and body
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')

  # Check status
  if [ "$http_code" == "$expected_status" ]; then
    echo -e "${GREEN}✓ PASS${NC} - $test_name (HTTP $http_code)"
    PASSED=$((PASSED + 1))
  else
    echo -e "${RED}✗ FAIL${NC} - $test_name"
    echo "  Expected: $expected_status, Got: $http_code"
    echo "  Response: $body"
    FAILED=$((FAILED + 1))
  fi
}

echo "========================================="
echo "    Products API Test Suite"
echo "========================================="
echo ""

# Step 1: Get Auth Token
echo -e "${YELLOW}[1/3] Authentication${NC}"
TOKEN=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}' \
  "$API_URL/auth/login" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}✗ Failed to get authentication token${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Authentication successful${NC}"
echo ""

# Step 2: Category Tests
echo -e "${YELLOW}[2/3] Category Management Tests${NC}"

# Create category
CAT_ID=$(curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"إلكترونيات","description":"منتجات إلكترونية"}' \
  "$API_URL/api/categories" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)

test_endpoint "Create Category" "POST" "/api/categories" '{"name":"ملابس","description":"منتجات ملابس"}' "201"
test_endpoint "Get All Categories" "GET" "/api/categories?page=1&limit=10" "" "200"
test_endpoint "Get Category Tree" "GET" "/api/categories/tree" "" "200"

if [ ! -z "$CAT_ID" ]; then
  test_endpoint "Get Category By ID" "GET" "/api/categories/$CAT_ID" "" "200"
  test_endpoint "Update Category" "PUT" "/api/categories/$CAT_ID" '{"name":"إلكترونيات محدثة"}' "200"
fi

echo ""

# Step 3: Product Tests
echo -e "${YELLOW}[3/3] Product Management Tests${NC}"

# Use existing or create category for products
if [ -z "$CAT_ID" ]; then
  echo -e "${RED}⚠ Warning: Skipping product tests (no category)${NC}"
else
  # Create product
  PROD_ID=$(curl -s -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"code\":\"PROD001\",\"name\":\"هاتف ذكي\",\"categoryId\":\"$CAT_ID\",\"costPrice\":100,\"sellingPrice\":150,\"currentStock\":50,\"minStock\":10}" \
    "$API_URL/api/products" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)

  test_endpoint "Create Product" "POST" "/api/products" "{\"code\":\"PROD002\",\"name\":\"لابتوب\",\"categoryId\":\"$CAT_ID\",\"costPrice\":500,\"sellingPrice\":800}" "201"
  test_endpoint "Get All Products" "GET" "/api/products?page=1&limit=10" "" "200"
  test_endpoint "Get Product By Code" "GET" "/api/products/code/PROD001" "" "200"
  test_endpoint "Search Products" "GET" "/api/products/search?q=PROD" "" "200"

  if [ ! -z "$PROD_ID" ]; then
    test_endpoint "Get Product By ID" "GET" "/api/products/$PROD_ID" "" "200"
    test_endpoint "Get Product Stock" "GET" "/api/inventory/$PROD_ID/balance" "" "200"
    test_endpoint "Update Product" "PUT" "/api/products/$PROD_ID" '{"name":"هاتف ذكي محدث"}' "200"
    test_endpoint "Update Price" "POST" "/api/products/$PROD_ID/price-update" '{"sellingPrice":160,"reason":"تعديل السعر"}' "200"
    test_endpoint "Update Reorder Level" "PUT" "/api/products/$PROD_ID/reorder-level" '{"minStock":20,"maxStock":100}' "200"

    # Inventory Tests
    test_endpoint "Add Stock" "POST" "/api/inventory/$PROD_ID/add" '{"quantity":30,"reason":"شراء من المورد"}' "200"
    test_endpoint "Get Balance" "GET" "/api/inventory/$PROD_ID/balance" "" "200"
    test_endpoint "Get Movements" "GET" "/api/inventory/$PROD_ID/movements?page=1&limit=10" "" "200"

    test_endpoint "Remove Stock" "POST" "/api/inventory/$PROD_ID/remove" '{"quantity":10,"reason":"بيع"}' "200"
    test_endpoint "Adjust Stock" "POST" "/api/inventory/$PROD_ID/adjust" '{"quantity":40,"reason":"جرد"}' "200"

    # Get inventory summary
    test_endpoint "Get Inventory Summary" "GET" "/api/inventory/summary" "" "200"
    test_endpoint "Get Inventory Report" "GET" "/api/inventory/report" "" "200"
    test_endpoint "Get Low Stock Products" "GET" "/api/inventory/low-stock" "" "200"
  fi
fi

echo ""
echo "========================================="
echo "    Test Results"
echo "========================================="
echo -e "Total:  $TOTAL"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"

if [ $FAILED -eq 0 ]; then
  echo -e "\nResult: ${GREEN}100% - SUCCESS ✓${NC}"
  exit 0
else
  PERCENTAGE=$((100 * PASSED / TOTAL))
  echo -e "\nResult: ${RED}$PERCENTAGE% - FAILED ✗${NC}"
  exit 1
fi
