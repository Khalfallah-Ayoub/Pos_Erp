#!/bin/bash

# ============================================================================
# PRODUCTS MODULE - COMPREHENSIVE TEST SUITE
# ============================================================================

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

API_URL="http://localhost:3000"
PASSED=0
FAILED=0
TOTAL=0

# Test endpoint with verbose output
test_endpoint() {
  local name=$1
  local method=$2
  local path=$3
  local data=$4
  local expected=$5
  TOTAL=$((TOTAL + 1))

  if [ "$method" = "GET" ]; then
    response=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $TOKEN" "$API_URL$path")
  else
    response=$(curl -s -w "\n%{http_code}" -X $method -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" -d "$data" "$API_URL$path")
  fi

  code=$(echo "$response" | tail -1)
  body=$(echo "$response" | sed '$d')

  if [ "$code" = "$expected" ]; then
    echo -e "${GREEN}✓${NC} $name (HTTP $code)"
    PASSED=$((PASSED + 1))
  else
    echo -e "${RED}✗${NC} $name - Expected $expected, got $code"
    if [ ! -z "$body" ]; then
      echo "   Response: $(echo "$body" | head -c 100)..."
    fi
    FAILED=$((FAILED + 1))
  fi

  echo "$body"
}

echo -e "${BLUE}========== PRODUCTS API - COMPREHENSIVE TEST ==========${NC}\n"

# ============================================================================
# 1. AUTHENTICATION
# ============================================================================

echo "1️⃣  AUTHENTICATION"
resp=$(curl -s -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}' "$API_URL/auth/login")
TOKEN=$(echo "$resp" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}✗ Failed to login${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Authentication successful${NC}\n"

# ============================================================================
# 2. CLEAN DATABASE
# ============================================================================

echo "🧹 CLEANING DATABASE"
PGPASSWORD="Ayoub@100" psql -U postgres -d howchat -c "
DELETE FROM product_price_history;
DELETE FROM stock_movements;
DELETE FROM products;
DELETE FROM categories;
" 2>/dev/null
echo -e "${GREEN}✓ Database cleaned${NC}\n"

# ============================================================================
# 3. CATEGORIES - 8 TESTS
# ============================================================================

echo -e "${YELLOW}2️⃣  CATEGORIES MANAGEMENT (8 tests)${NC}"

echo "Creating categories..."
resp=$(test_endpoint "  ✓ Create Category 1: Electronics" "POST" "/api/categories" \
  '{"name":"Electronics","description":"Electronic products"}' "201")
CAT1=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
echo ""

resp=$(test_endpoint "  ✓ Create Category 2: Clothes" "POST" "/api/categories" \
  '{"name":"Clothes","description":"Clothing items"}' "201")
CAT2=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
echo ""

test_endpoint "  ✓ Get All Categories" "GET" "/api/categories?page=1&limit=10" "" "200" > /dev/null
echo ""

test_endpoint "  ✓ Get Category Tree (Hierarchy)" "GET" "/api/categories/tree" "" "200" > /dev/null
echo ""

if [ -n "$CAT1" ]; then
  test_endpoint "  ✓ Get Category By ID" "GET" "/api/categories/$CAT1" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Update Category" "PUT" "/api/categories/$CAT1" \
    '{"name":"Electronics Updated"}' "200" > /dev/null
  echo ""
fi

if [ -n "$CAT2" ]; then
  test_endpoint "  ✓ Delete Category (Soft Delete)" "DELETE" "/api/categories/$CAT2" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Restore Deleted Category" "POST" "/api/categories/$CAT2/restore" "" "200" > /dev/null
  echo ""
fi

echo ""

# ============================================================================
# 4. PRODUCTS - 13 TESTS
# ============================================================================

if [ -n "$CAT1" ]; then
  echo -e "${YELLOW}3️⃣  PRODUCTS MANAGEMENT (13 tests)${NC}"

  echo "Creating products..."
  resp=$(test_endpoint "  ✓ Create Product 1: Smartphone" "POST" "/api/products" \
    "{\"code\":\"PROD001\",\"name\":\"Smartphone\",\"categoryId\":\"$CAT1\",\"costPrice\":100,\"sellingPrice\":150,\"currentStock\":50,\"minStock\":10}" "201")
  PROD1=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""

  resp=$(test_endpoint "  ✓ Create Product 2: Laptop" "POST" "/api/products" \
    "{\"code\":\"PROD002\",\"name\":\"Laptop\",\"categoryId\":\"$CAT1\",\"costPrice\":500,\"sellingPrice\":800,\"currentStock\":20,\"minStock\":5}" "201")
  PROD2=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""

  resp=$(test_endpoint "  ✓ Create Product 3: Tablet" "POST" "/api/products" \
    "{\"code\":\"PROD003\",\"name\":\"Tablet\",\"categoryId\":\"$CAT1\",\"costPrice\":200,\"sellingPrice\":300,\"currentStock\":30,\"minStock\":8}" "201")
  PROD3=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""

  test_endpoint "  ✓ Get All Products" "GET" "/api/products?page=1&limit=10" "" "200" > /dev/null
  echo ""

  if [ -n "$PROD1" ]; then
    test_endpoint "  ✓ Get Product By ID" "GET" "/api/products/$PROD1" "" "200" > /dev/null
    echo ""
  fi

  test_endpoint "  ✓ Get Product By Code" "GET" "/api/products/code/PROD001" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Search Products" "GET" "/api/products/search?q=PROD" "" "200" > /dev/null
  echo ""

  if [ -n "$PROD1" ]; then
    test_endpoint "  ✓ Update Product" "PUT" "/api/products/$PROD1" \
      '{"name":"Smartphone Pro"}' "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Update Price" "POST" "/api/products/$PROD1/price-update" \
      '{"sellingPrice":160,"reason":"Price increase"}' "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Get Price History" "GET" "/api/products/$PROD1/price-history" "" "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Update Reorder Level" "PUT" "/api/products/$PROD1/reorder-level" \
      '{"minStock":15,"maxStock":100}' "200" > /dev/null
    echo ""
  fi

  if [ -n "$PROD2" ]; then
    test_endpoint "  ✓ Delete Product (Soft Delete)" "DELETE" "/api/products/$PROD2" "" "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Restore Deleted Product" "POST" "/api/products/$PROD2/restore" "" "200" > /dev/null
    echo ""
  fi

  echo ""

  # ============================================================================
  # 5. INVENTORY - 10 TESTS
  # ============================================================================

  echo -e "${YELLOW}4️⃣  INVENTORY MANAGEMENT (10 tests)${NC}"

  if [ -n "$PROD1" ]; then
    test_endpoint "  ✓ Add Stock (Purchase)" "POST" "/api/inventory/$PROD1/add" \
      '{"quantity":30,"reason":"Purchase"}' "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Get Stock Balance" "GET" "/api/inventory/$PROD1/balance" "" "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Remove Stock (Sale)" "POST" "/api/inventory/$PROD1/remove" \
      '{"quantity":10,"reason":"Sale"}' "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Adjust Stock to Exact Qty" "POST" "/api/inventory/$PROD1/adjust" \
      '{"quantity":40,"reason":"Count"}' "200" > /dev/null
    echo ""

    test_endpoint "  ✓ Get Stock Movements" "GET" "/api/inventory/$PROD1/movements" "" "200" > /dev/null
    echo ""
  fi

  if [ -n "$PROD3" ] && [ -n "$PROD1" ]; then
    test_endpoint "  ✓ Transfer Stock Between Products" "POST" "/api/inventory/transfer" \
      "{\"fromProductId\":\"$PROD1\",\"toProductId\":\"$PROD3\",\"quantity\":5,\"reason\":\"Transfer\"}" "200" > /dev/null
    echo ""
  fi

  test_endpoint "  ✓ Get Inventory Summary" "GET" "/api/inventory/summary" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Get Low Stock Products" "GET" "/api/inventory/low-stock" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Get Inventory Report" "GET" "/api/inventory/report" "" "200" > /dev/null
  echo ""

  echo ""

  # ============================================================================
  # 6. ADVANCED QUERIES - 8 TESTS
  # ============================================================================

  echo -e "${YELLOW}5️⃣  ADVANCED FILTERING & QUERIES (8 tests)${NC}"

  test_endpoint "  ✓ Filter by Category" "GET" "/api/products?categoryId=$CAT1&page=1&limit=10" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Get Active Only" "GET" "/api/products?isActive=true" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Get In Stock Products" "GET" "/api/products?inStock=true" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Get Low Stock Products" "GET" "/api/products?lowStock=true" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Sort by Name (ASC)" "GET" "/api/products?sortBy=name&sortOrder=asc" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Sort by Price (DESC)" "GET" "/api/products?sortBy=sellingPrice&sortOrder=desc" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Get Category with Products" "GET" "/api/categories/$CAT1/products" "" "200" > /dev/null
  echo ""

  test_endpoint "  ✓ Get Categories Tree" "GET" "/api/categories/tree" "" "200" > /dev/null
  echo ""

  echo ""

  # ============================================================================
  # 7. ERROR CASES - 5 TESTS
  # ============================================================================

  echo -e "${YELLOW}6️⃣  ERROR CASES & VALIDATIONS (5 tests)${NC}"

  test_endpoint "  ✓ Duplicate Category Name" "POST" "/api/categories" \
    '{"name":"Electronics"}' "409" > /dev/null
  echo ""

  test_endpoint "  ✓ Duplicate Product Code" "POST" "/api/products" \
    "{\"code\":\"PROD001\",\"name\":\"New\",\"categoryId\":\"$CAT1\",\"costPrice\":100,\"sellingPrice\":150}" "409" > /dev/null
  echo ""

  test_endpoint "  ✓ Invalid Price (Cost >= Selling)" "POST" "/api/products" \
    "{\"code\":\"PROD999\",\"name\":\"Test\",\"categoryId\":\"$CAT1\",\"costPrice\":200,\"sellingPrice\":150}" "422" > /dev/null
  echo ""

  test_endpoint "  ✓ Missing Required Field" "POST" "/api/categories" \
    '{"description":"No name"}' "400" > /dev/null
  echo ""

  if [ -n "$PROD1" ]; then
    test_endpoint "  ✓ Insufficient Stock Removal" "POST" "/api/inventory/$PROD1/remove" \
      '{"quantity":10000,"reason":"Too much"}' "400" > /dev/null
    echo ""
  fi

fi

# ============================================================================
# FINAL SUMMARY
# ============================================================================

echo ""
echo -e "${BLUE}═════════════════════════════════════════════════${NC}"
echo "         📊 TEST RESULTS SUMMARY"
echo -e "${BLUE}═════════════════════════════════════════════════${NC}"
echo ""
echo "Total Tests:     $TOTAL"
echo -e "Passed:          ${GREEN}$PASSED${NC}"
echo -e "Failed:          ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}═════════════════════════════════════════════════${NC}"
  echo -e "${GREEN}           ✅ 100% SUCCESS! ALL TESTS PASSED! 🎉${NC}"
  echo -e "${GREEN}═════════════════════════════════════════════════${NC}"
  exit 0
else
  pct=$((100 * PASSED / TOTAL))
  echo -e "${RED}═════════════════════════════════════════════════${NC}"
  echo -e "${RED}      ⚠️  $pct% PASSED - $FAILED TESTS FAILED${NC}"
  echo -e "${RED}═════════════════════════════════════════════════${NC}"
  exit 1
fi
