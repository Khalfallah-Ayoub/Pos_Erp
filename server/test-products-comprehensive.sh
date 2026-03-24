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
    echo -e "${GREEN}✓${NC} $name (HTTP $code)"
    PASSED=$((PASSED + 1))
  else
    echo -e "${RED}✗${NC} $name - Expected $expected, got $code"
    FAILED=$((FAILED + 1))
  fi
  
  echo "$body"
}

echo -e "${BLUE}========== PRODUCTS API TEST SUITE ==========${NC}\n"

# LOGIN
echo "1️⃣  Authentication..."
resp=$(curl -s -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}' "$API_URL/auth/login")
TOKEN=$(echo "$resp" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Logged in${NC}\n"

# CLEAN DB
echo "🧹 Cleaning database..."
PGPASSWORD="Ayoub@100" psql -U postgres -d howchat -c "
DELETE FROM product_price_history;
DELETE FROM stock_movements;
DELETE FROM products;
DELETE FROM categories;
" 2>/dev/null
echo ""

# CATEGORIES
echo -e "${YELLOW}2️⃣  CATEGORIES${NC}"
resp=$(test_endpoint "Create Cat 1" "POST" "/api/categories" \
  '{"name":"Electronics","description":"Electronic products"}' "201")
CAT1=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
echo ""

resp=$(test_endpoint "Create Cat 2" "POST" "/api/categories" \
  '{"name":"Clothes","description":"Clothing items"}' "201")
CAT2=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
echo ""

test_endpoint "Get All Categories" "GET" "/api/categories?page=1&limit=10" "" "200" > /dev/null
echo ""

test_endpoint "Get Category Tree" "GET" "/api/categories/tree" "" "200" > /dev/null
echo ""

[ -n "$CAT1" ] && test_endpoint "Get Category By ID" "GET" "/api/categories/$CAT1" "" "200" > /dev/null
echo ""

[ -n "$CAT1" ] && test_endpoint "Update Category" "PUT" "/api/categories/$CAT1" \
  '{"name":"Electronics Updated"}' "200" > /dev/null
echo ""

[ -n "$CAT2" ] && test_endpoint "Delete Category" "DELETE" "/api/categories/$CAT2" "" "200" > /dev/null
echo ""

[ -n "$CAT2" ] && test_endpoint "Restore Category" "POST" "/api/categories/$CAT2/restore" "" "200" > /dev/null
echo ""

# PRODUCTS
if [ -n "$CAT1" ]; then
  echo -e "${YELLOW}3️⃣  PRODUCTS${NC}"
  
  resp=$(test_endpoint "Create Product 1" "POST" "/api/products" \
    "{\"code\":\"PROD001\",\"name\":\"Smartphone\",\"categoryId\":\"$CAT1\",\"costPrice\":100,\"sellingPrice\":150,\"currentStock\":50,\"minStock\":10}" "201")
  PROD1=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""
  
  resp=$(test_endpoint "Create Product 2" "POST" "/api/products" \
    "{\"code\":\"PROD002\",\"name\":\"Laptop\",\"categoryId\":\"$CAT1\",\"costPrice\":500,\"sellingPrice\":800,\"currentStock\":20,\"minStock\":5}" "201")
  PROD2=$(echo "$resp" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
  echo ""
  
  test_endpoint "Get All Products" "GET" "/api/products?page=1&limit=10" "" "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Get Product By ID" "GET" "/api/products/$PROD1" "" "200" > /dev/null
  echo ""
  
  test_endpoint "Get Product By Code" "GET" "/api/products/code/PROD001" "" "200" > /dev/null
  echo ""
  
  test_endpoint "Search Products" "GET" "/api/products/search?q=PROD" "" "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Update Product" "PUT" "/api/products/$PROD1" \
    '{"name":"Smartphone Pro"}' "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Update Price" "POST" "/api/products/$PROD1/price-update" \
    '{"sellingPrice":160,"reason":"Price increase"}' "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Get Price History" "GET" "/api/products/$PROD1/price-history" "" "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Update Reorder Level" "PUT" "/api/products/$PROD1/reorder-level" \
    '{"minStock":15,"maxStock":100}' "200" > /dev/null
  echo ""
  
  [ -n "$PROD2" ] && test_endpoint "Delete Product" "DELETE" "/api/products/$PROD2" "" "200" > /dev/null
  echo ""
  
  [ -n "$PROD2" ] && test_endpoint "Restore Product" "POST" "/api/products/$PROD2/restore" "" "200" > /dev/null
  echo ""
  
  # INVENTORY
  echo -e "${YELLOW}4️⃣  INVENTORY${NC}"
  
  [ -n "$PROD1" ] && test_endpoint "Add Stock" "POST" "/api/inventory/$PROD1/add" \
    '{"quantity":30,"reason":"Purchase"}' "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Get Balance" "GET" "/api/inventory/$PROD1/balance" "" "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Remove Stock" "POST" "/api/inventory/$PROD1/remove" \
    '{"quantity":10,"reason":"Sale"}' "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Adjust Stock" "POST" "/api/inventory/$PROD1/adjust" \
    '{"quantity":40,"reason":"Count"}' "200" > /dev/null
  echo ""
  
  [ -n "$PROD1" ] && test_endpoint "Get Movements" "GET" "/api/inventory/$PROD1/movements" "" "200" > /dev/null
  echo ""
  
  test_endpoint "Inventory Summary" "GET" "/api/inventory/summary" "" "200" > /dev/null
  echo ""
  
  test_endpoint "Low Stock Products" "GET" "/api/inventory/low-stock" "" "200" > /dev/null
  echo ""
  
  # ERROR CASES
  echo -e "${YELLOW}5️⃣  ERROR CASES${NC}"
  test_endpoint "Duplicate Category" "POST" "/api/categories" \
    '{"name":"Electronics"}' "409" > /dev/null
  echo ""
  
  test_endpoint "Duplicate Product Code" "POST" "/api/products" \
    "{\"code\":\"PROD001\",\"name\":\"New\",\"categoryId\":\"$CAT1\",\"costPrice\":100,\"sellingPrice\":150}" "409" > /dev/null
  echo ""
  
  test_endpoint "Invalid Price" "POST" "/api/products" \
    "{\"code\":\"PROD999\",\"name\":\"Test\",\"categoryId\":\"$CAT1\",\"costPrice\":200,\"sellingPrice\":150}" "422" > /dev/null
  echo ""
fi

# SUMMARY
echo ""
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo "Total: $TOTAL | Passed: ${GREEN}$PASSED${NC} | Failed: ${RED}$FAILED${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}"

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✅ 100% SUCCESS!${NC}"
  exit 0
else
  pct=$((100 * PASSED / TOTAL))
  echo -e "${RED}⚠️  $pct% - $FAILED FAILED${NC}"
  exit 1
fi
