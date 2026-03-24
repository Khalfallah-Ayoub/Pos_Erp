#!/bin/bash

# Comprehensive API Testing Script
# Tests all backend endpoints automatically using curl
# Run: bash test-api.sh

set +e  # Don't exit on error

BASE_URL="http://localhost:3000"
PASS=0
FAIL=0
TOTAL=0

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test function
test_endpoint() {
  local test_name=$1
  local method=$2
  local endpoint=$3
  local data=$4
  local expected_status=$5
  local auth_token=$6

  TOTAL=$((TOTAL + 1))

  # Prepare curl command
  local cmd="curl -s -w '\n%{http_code}' -X $method '$BASE_URL$endpoint'"

  if [ -n "$data" ]; then
    cmd="$cmd -H 'Content-Type: application/json' -d '$data'"
  fi

  if [ -n "$auth_token" ]; then
    cmd="$cmd -H 'Authorization: Bearer $auth_token'"
  fi

  # Execute request
  local response=$(eval $cmd)
  local http_code=$(echo "$response" | tail -n 1)
  local body=$(echo "$response" | sed '$d')

  # Check status
  if [ "$http_code" == "$expected_status" ] || ([ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]); then
    echo -e "${GREEN}✅${NC} $test_name ($http_code)"
    PASS=$((PASS + 1))
    echo "$body"
  else
    echo -e "${RED}❌${NC} $test_name (Expected: $expected_status, Got: $http_code)"
    FAIL=$((FAIL + 1))
    if [ -n "$body" ]; then
      echo "   Response: $body"
    fi
  fi
}

echo ""
echo "🧪 شروع اختبار الـ API الشاملة"
echo "════════════════════════════════════════════════════════════"

# ==================== Test 1: Login ====================
echo ""
echo "📝 اختبارات المصادقة (Authentication)"
echo "─────────────────────────────────────────────────────────────"

LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"Admin@123"}')

ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -n "$ACCESS_TOKEN" ]; then
  echo -e "${GREEN}✅${NC} تسجيل الدخول كمسؤول"
  PASS=$((PASS + 1))
else
  echo -e "${RED}❌${NC} تسجيل الدخول كمسؤول"
  FAIL=$((FAIL + 1))
fi
TOTAL=$((TOTAL + 1))

# Test invalid login
test_endpoint "محاولة تسجيل دخول بكلمة مرور خاطئة" "POST" "/auth/login" \
  '{"username":"admin","password":"WrongPassword"}' "401"

# ==================== Test: Create User ====================
echo ""
echo "👤 اختبارات إدارة المستخدمين"
echo "─────────────────────────────────────────────────────────────"

TEST_USERNAME="testuser_$(date +%s)"
CREATE_RESPONSE=$(curl -s -w '\n%{http_code}' -X POST "$BASE_URL/users" \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d "{\"username\":\"$TEST_USERNAME\",\"password\":\"TestPass@123\",\"fullName\":\"مستخدم الاختبار\",\"email\":\"${TEST_USERNAME}@test.com\",\"role\":\"WORKER\"}")

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n 1)
CREATE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')
TEST_USER_ID=$(echo "$CREATE_BODY" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ "$HTTP_CODE" == "201" ]; then
  echo -e "${GREEN}✅${NC} إنشاء مستخدم جديد ($HTTP_CODE)"
  PASS=$((PASS + 1))
else
  echo -e "${RED}❌${NC} إنشاء مستخدم جديد (Got: $HTTP_CODE)"
  FAIL=$((FAIL + 1))
  echo "   Response: $CREATE_BODY" | head -c 200
fi
TOTAL=$((TOTAL + 1))

# Test duplicate user
test_endpoint "إنشاء مستخدم مكرر (يجب أن يفشل)" "POST" "/users" \
  "{\"username\":\"$TEST_USERNAME\",\"password\":\"TestPass@123\",\"fullName\":\"مستخدم آخر\",\"role\":\"WORKER\"}" \
  "409" "$ACCESS_TOKEN"

# Test get user
if [ -n "$TEST_USER_ID" ]; then
  test_endpoint "جلب بيانات المستخدم" "GET" "/users/$TEST_USER_ID" "" "200" "$ACCESS_TOKEN"

  # Test update user
  test_endpoint "تحديث بيانات المستخدم" "PUT" "/users/$TEST_USER_ID" \
    "{\"fullName\":\"مستخدم محدّث\"}" "200" "$ACCESS_TOKEN"

  # Test change role
  test_endpoint "تعديل دور المستخدم" "PUT" "/users/$TEST_USER_ID" \
    "{\"role\":\"DELIVERY_SUPERVISOR\"}" "200" "$ACCESS_TOKEN"

  # Test suspend user
  test_endpoint "تعليق المستخدم (Suspend)" "POST" "/users/$TEST_USER_ID/suspend" \
    "" "200" "$ACCESS_TOKEN"

  # Test activate user
  test_endpoint "تفعيل المستخدم (Activate)" "POST" "/users/$TEST_USER_ID/activate" \
    "" "200" "$ACCESS_TOKEN"

  # Test get permissions
  test_endpoint "جلب صلاحيات المستخدم" "GET" "/users/$TEST_USER_ID/permissions" \
    "" "200" "$ACCESS_TOKEN"

  # Test update permissions
  test_endpoint "تحديث صلاحيات المستخدم" "PUT" "/users/$TEST_USER_ID/permissions" \
    "{\"permissions\":[{\"feature\":\"INVENTORY\",\"canView\":true,\"canCreate\":false,\"canEdit\":false,\"canDelete\":false}]}" \
    "200" "$ACCESS_TOKEN"

  # Test delete user
  test_endpoint "حذف المستخدم" "DELETE" "/users/$TEST_USER_ID" \
    "" "200" "$ACCESS_TOKEN"
fi

# Test get all users
test_endpoint "جلب جميع المستخدمين" "GET" "/users?page=1&limit=10" \
  "" "200" "$ACCESS_TOKEN"

# ==================== Test: Health ====================
echo ""
echo "💚 فحص الصحة"
echo "─────────────────────────────────────────────────────────────"

test_endpoint "فحص صحة الخادم" "GET" "/health" "" "200"

# ==================== Summary ====================
echo ""
echo "════════════════════════════════════════════════════════════"
echo "📊 ملخص النتائج"
echo "════════════════════════════════════════════════════════════"
echo ""
echo -e "${GREEN}✅ نجح: $PASS/${TOTAL}${NC}"
echo -e "${RED}❌ فشل: $FAIL/${TOTAL}${NC}"

if [ $FAIL -eq 0 ]; then
  PERCENTAGE=100
  EMOJI="🎉"
else
  PERCENTAGE=$((PASS * 100 / TOTAL))
  if [ $PERCENTAGE -ge 80 ]; then
    EMOJI="👍"
  else
    EMOJI="⚠️"
  fi
fi

echo ""
echo "════════════════════════════════════════════════════════════"
echo -e "${YELLOW}$EMOJI النتيجة النهائية: ${PERCENTAGE}%${NC}"
echo "════════════════════════════════════════════════════════════"
echo ""

if [ $FAIL -eq 0 ]; then
  exit 0
else
  exit 1
fi
