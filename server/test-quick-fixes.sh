#!/bin/bash

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

API_URL="http://localhost:3000"
PASSED=0
FAILED=0

# Get token
echo "Getting auth token..."
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}' | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}✗ Failed to get token${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Got token${NC}"
echo ""

# Clean DB
PGPASSWORD="Ayoub@100" psql -U postgres -d howchat -c "DELETE FROM product_price_history; DELETE FROM stock_movements; DELETE FROM products; DELETE FROM categories;" 2>/dev/null

# Test 1: Create category
echo -e "${YELLOW}Test 1: Create Category${NC}"
CAT_RESP=$(curl -s -w "\n%{http_code}" -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Electronics","description":"Test"}' \
  http://localhost:3000/api/categories)
HTTP_CODE=$(echo "$CAT_RESP" | tail -1)
CAT_ID=$(echo "$CAT_RESP" | sed '$d' | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ "$HTTP_CODE" = "201" ]; then
  echo -e "${GREEN}✓ Category created (HTTP 201)${NC}"
  PASSED=$((PASSED+1))
else
  echo -e "${RED}✗ Expected 201, got $HTTP_CODE${NC}"
  FAILED=$((FAILED+1))
fi
echo "Category ID: $CAT_ID"
echo ""

# Test 2: Duplicate category should return 409
echo -e "${YELLOW}Test 2: Duplicate Category (should return 409)${NC}"
DUP_RESP=$(curl -s -w "\n%{http_code}" -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Electronics","description":"Duplicate"}' \
  http://localhost:3000/api/categories)
HTTP_CODE=$(echo "$DUP_RESP" | tail -1)

if [ "$HTTP_CODE" = "409" ]; then
  echo -e "${GREEN}✓ Duplicate rejected with 409${NC}"
  PASSED=$((PASSED+1))
else
  echo -e "${RED}✗ Expected 409, got $HTTP_CODE${NC}"
  FAILED=$((FAILED+1))
fi
echo ""

# Test 3: Bad price validation should return 422
echo -e "${YELLOW}Test 3: Bad Price Validation (costPrice=200, sellingPrice=150, should return 422)${NC}"
PRICE_RESP=$(curl -s -w "\n%{http_code}" -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"code":"BAD001","name":"BadPrice","categoryId":"'$CAT_ID'","costPrice":200,"sellingPrice":150}' \
  http://localhost:3000/api/products)
HTTP_CODE=$(echo "$PRICE_RESP" | tail -1)
BODY=$(echo "$PRICE_RESP" | sed '$d')

if [ "$HTTP_CODE" = "422" ]; then
  echo -e "${GREEN}✓ Bad price rejected with 422${NC}"
  PASSED=$((PASSED+1))
else
  echo -e "${RED}✗ Expected 422, got $HTTP_CODE${NC}"
  FAILED=$((FAILED+1))
fi
echo "Response: $BODY" | head -c 200
echo ""
echo ""

# Test 4: Price history endpoint
echo -e "${YELLOW}Test 4: Create Product then Get Price History${NC}"
PROD_RESP=$(curl -s -w "\n%{http_code}" -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"code":"PROD001","name":"Smartphone","categoryId":"'$CAT_ID'","costPrice":100,"sellingPrice":200}' \
  http://localhost:3000/api/products)
HTTP_CODE=$(echo "$PROD_RESP" | tail -1)
PROD_ID=$(echo "$PROD_RESP" | sed '$d' | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ "$HTTP_CODE" = "201" ]; then
  echo -e "${GREEN}✓ Product created (HTTP 201)${NC}"
  PASSED=$((PASSED+1))
else
  echo -e "${RED}✗ Expected 201, got $HTTP_CODE${NC}"
  FAILED=$((FAILED+1))
fi

# Get price history
HIST_RESP=$(curl -s -w "\n%{http_code}" -X GET \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/products/$PROD_ID/price-history)
HTTP_CODE=$(echo "$HIST_RESP" | tail -1)

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓ Price history retrieved (HTTP 200)${NC}"
  PASSED=$((PASSED+1))
else
  echo -e "${RED}✗ Expected 200, got $HTTP_CODE${NC}"
  FAILED=$((FAILED+1))
fi
echo ""

# Summary
echo -e "${YELLOW}═════════════════════════════════════════${NC}"
echo "Passed: ${GREEN}$PASSED${NC}/4"
echo "Failed: ${RED}$FAILED${NC}/4"
echo -e "${YELLOW}═════════════════════════════════════════${NC}"
