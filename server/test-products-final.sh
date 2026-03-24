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

declare -a ERRORS

# Test endpoint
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
    echo -e "${GREEN}✓${NC} $name"
    PASSED=$((PASSED + 1))
  else
    echo -e "${RED}✗${NC} $name (Expected $expected, got $code)"
    ERRORS+=("$name - Expected $expected, got $code")
    FAILED=$((FAILED + 1))
  fi

  echo "$body"
}

echo -e "${BLUE}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  🧪 PRODUCTS MODULE - COMPREHENSIVE TEST SUITE           ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════╝${NC}\n"

# ============================================================================
# AUTHENTICATION
# ============================================================================

echo "1️⃣  AUTHENTICATION"
resp=$(curl -s -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}' "$API_URL/auth/login")
TOKEN=$(echo "$resp" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}✗ Failed to get token${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Logged in successfully${NC}\n"

# ============================================================================
# CLEAN DATABASE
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
# TESTS
# ============================================================================

echo -e "${YELLOW}2️⃣  CATEGORIES (8 tests)${NC}"
resp=$(test_endpoint "Create Cat 1" "POST" "/api/categories" '{"name":"Electronics","description":"Electronic products"}' "201")
CAT1=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
echo ""

resp=$(test_endpoint "Create Cat 2" "POST" "/api/categories" '{"name":"Clothes","description":"Clothing"}' "201")
CAT2=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
echo ""

test_endpoint "Get All" "GET" "/api/categories?page=1&limit=10" "" "200" > /dev/null
echo ""

test_endpoint "Get Tree" "GET" "/api/categories/tree" "" "200" > /dev/null
echo ""

[ -n "$CAT1" ] && test_endpoint "Get By ID" "GET" "/api/categories/$CAT1" "" "200" > /dev/null
echo ""

[ -n "$CAT1" ] && test_endpoint "Update" "PUT" "/api/categories/$CAT1" '{"name":"Electronics Updated"}' "200" > /dev/null
echo ""

[ -n "$CAT2" ] && test_endpoint "Delete" "DELETE" "/api/categories/$CAT2" "" "200" > /dev/null
echo ""

[ -n "$CAT2" ] && test_endpoint "Restore" "POST" "/api/categories/$CAT2/restore" "" "200" > /dev/null
echo ""

if [ -n "$CAT1" ]; then
  echo -e "${YELLOW}3️⃣  PRODUCTS (13 tests)${NC}"

  resp=$(test_endpoint "Create Prod 1" "POST" "/api/products" "{\"code\":\"PROD001\",\"name\":\"Smartphone\",\"categoryId\":\"$CAT1\",\"costPrice\":100,\"sellingPrice\":150,\"currentStock\":50,\"minStock\":10}" "201")
  PROD1=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""

  resp=$(test_endpoint "Create Prod 2" "POST" "/api/products" "{\"code\":\"PROD002\",\"name\":\"Laptop\",\"categoryId\":\"$CAT1\",\"costPrice\":500,\"sellingPrice\":800}" "201")
  PROD2=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""

  resp=$(test_endpoint "Create Prod 3" "POST" "/api/products" "{\"code\":\"PROD003\",\"name\":\"Tablet\",\"categoryId\":\"$CAT1\",\"costPrice\":200,\"sellingPrice\":300}" "201")
  PROD3=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""

  test_endpoint "Get All" "GET" "/api/products?page=1&limit=10" "" "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Get By ID" "GET" "/api/products/$PROD1" "" "200" > /dev/null
  echo ""

  test_endpoint "Get By Code" "GET" "/api/products/code/PROD001" "" "200" > /dev/null
  echo ""

  test_endpoint "Search" "GET" "/api/products/search?q=PROD" "" "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Update" "PUT" "/api/products/$PROD1" '{"name":"Smartphone Pro"}' "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Update Price" "POST" "/api/products/$PROD1/price-update" '{"sellingPrice":160}' "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Get Price History" "GET" "/api/products/$PROD1/price-history" "" "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Update Reorder" "PUT" "/api/products/$PROD1/reorder-level" '{"minStock":15,"maxStock":100}' "200" > /dev/null
  echo ""

  [ -n "$PROD2" ] && test_endpoint "Delete" "DELETE" "/api/products/$PROD2" "" "200" > /dev/null
  echo ""

  [ -n "$PROD2" ] && test_endpoint "Restore" "POST" "/api/products/$PROD2/restore" "" "200" > /dev/null
  echo ""

  echo -e "${YELLOW}4️⃣  INVENTORY (10 tests)${NC}"

  [ -n "$PROD1" ] && test_endpoint "Add Stock" "POST" "/api/inventory/$PROD1/add" '{"quantity":30,"reason":"Purchase"}' "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Get Balance" "GET" "/api/inventory/$PROD1/balance" "" "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Remove Stock" "POST" "/api/inventory/$PROD1/remove" '{"quantity":10,"reason":"Sale"}' "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Adjust Stock" "POST" "/api/inventory/$PROD1/adjust" '{"quantity":40,"reason":"Count"}' "200" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Get Movements" "GET" "/api/inventory/$PROD1/movements" "" "200" > /dev/null
  echo ""

  [ -n "$PROD3" ] && [ -n "$PROD1" ] && test_endpoint "Transfer" "POST" "/api/inventory/transfer" "{\"fromProductId\":\"$PROD1\",\"toProductId\":\"$PROD3\",\"quantity\":5,\"reason\":\"Transfer\"}" "200" > /dev/null
  echo ""

  test_endpoint "Summary" "GET" "/api/inventory/summary" "" "200" > /dev/null
  echo ""

  test_endpoint "Low Stock" "GET" "/api/inventory/low-stock" "" "200" > /dev/null
  echo ""

  test_endpoint "Report" "GET" "/api/inventory/report" "" "200" > /dev/null
  echo ""

  echo -e "${YELLOW}5️⃣  ADVANCED QUERIES (8 tests)${NC}"

  test_endpoint "Filter by Cat" "GET" "/api/products?categoryId=$CAT1" "" "200" > /dev/null
  echo ""

  test_endpoint "Active Only" "GET" "/api/products?isActive=true" "" "200" > /dev/null
  echo ""

  test_endpoint "In Stock" "GET" "/api/products?inStock=true" "" "200" > /dev/null
  echo ""

  test_endpoint "Low Stock" "GET" "/api/products?lowStock=true" "" "200" > /dev/null
  echo ""

  test_endpoint "Sort Name ASC" "GET" "/api/products?sortBy=name" "" "200" > /dev/null
  echo ""

  test_endpoint "Sort Price DESC" "GET" "/api/products?sortBy=sellingPrice&sortOrder=desc" "" "200" > /dev/null
  echo ""

  test_endpoint "Cat with Products" "GET" "/api/categories/$CAT1/products" "" "200" > /dev/null
  echo ""

  test_endpoint "Cat Tree" "GET" "/api/categories/tree" "" "200" > /dev/null
  echo ""

  echo -e "${YELLOW}6️⃣  ERROR CASES (5 tests)${NC}"

  test_endpoint "Dup Category" "POST" "/api/categories" '{"name":"Electronics"}' "409" > /dev/null
  echo ""

  test_endpoint "Dup Code" "POST" "/api/products" "{\"code\":\"PROD001\",\"name\":\"New\",\"categoryId\":\"$CAT1\",\"costPrice\":100,\"sellingPrice\":150}" "409" > /dev/null
  echo ""

  test_endpoint "Bad Price" "POST" "/api/products" "{\"code\":\"PROD999\",\"name\":\"Test\",\"categoryId\":\"$CAT1\",\"costPrice\":200,\"sellingPrice\":150}" "422" > /dev/null
  echo ""

  test_endpoint "Missing Field" "POST" "/api/categories" '{"description":"No name"}' "400" > /dev/null
  echo ""

  [ -n "$PROD1" ] && test_endpoint "Insuf Stock" "POST" "/api/inventory/$PROD1/remove" '{"quantity":10000,"reason":"Too much"}' "400" > /dev/null
  echo ""
fi

# ============================================================================
# SUMMARY
# ============================================================================

echo ""
echo -e "${BLUE}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                    📊 TEST SUMMARY                        ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo "Total:  $TOTAL"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -gt 0 ]; then
  echo -e "${RED}Failed Tests:${NC}"
  for error in "${ERRORS[@]}"; do
    echo "  - $error"
  done
  echo ""
fi

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✅ 100% SUCCESS - ALL TESTS PASSED!${NC}"
  exit 0
else
  pct=$((100 * PASSED / TOTAL))
  echo -e "${YELLOW}⚠️  $pct% PASSED${NC}"
  exit 1
fi
