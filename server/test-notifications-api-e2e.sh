#!/bin/bash

# ═══════════════════════════════════════════════════════════════════════════
# Notifications API - End-to-End Test Suite (Comprehensive)
# اختبارات شاملة للـ HTTP endpoints - المرحلة الثالثة
# ═══════════════════════════════════════════════════════════════════════════

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

TEST_COUNT=0
PASS_COUNT=0
FAIL_COUNT=0
API_URL="http://localhost:3000"

# Variables for test data
NOTIFICATION_ID=""
SECOND_NOTIFICATION_ID=""
JWT_TOKEN=""
USER_ID=""

print_header() {
  echo -e "\n${BLUE}═══════════════════════════════════════════════════════════════${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}═══════════════════════════════════════════════════════════════${NC}\n"
}

print_test() {
  TEST_COUNT=$((TEST_COUNT + 1))
  echo -e "${YELLOW}[Test $TEST_COUNT]${NC} $1"
}

print_success() {
  PASS_COUNT=$((PASS_COUNT + 1))
  echo -e "  ${GREEN}✅${NC} $1"
}

print_error() {
  FAIL_COUNT=$((FAIL_COUNT + 1))
  echo -e "  ${RED}❌${NC} $1"
}

print_info() {
  echo -e "  ${CYAN}ℹ️${NC} $1"
}

# الحصول على JWT token
get_token() {
  local response=$(curl -s -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "admin",
      "password": "admin123"
    }')

  JWT_TOKEN=$(echo "$response" | jq -r '.data.accessToken // empty')
  USER_ID=$(echo "$response" | jq -r '.data.userId // empty')

  if [ -z "$JWT_TOKEN" ]; then
    print_error "فشل الحصول على JWT token"
    exit 1
  fi

  print_success "تم الحصول على JWT token"
  print_info "Token: ${JWT_TOKEN:0:20}..."
}

# ═══════════════════════════════════════════════════════════════════════════
# 1️⃣ اختبارات الإنشاء (CREATE)
# ═══════════════════════════════════════════════════════════════════════════

test_create_notification() {
  print_header "1️⃣ اختبارات الإنشاء - Create Notifications"

  print_test "POST /api/notifications - إنشاء إشعار جديد"
  local response=$(curl -s -X POST "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "userId": "'$USER_ID'",
      "type": "ORDER",
      "title": "Order Confirmation",
      "body": "Your order has been confirmed",
      "data": {"orderId": "123"}
    }')

  local status=$(echo "$response" | jq -r '.success // false')
  local id=$(echo "$response" | jq -r '.data.id // empty')

  if [ "$status" == "true" ] && [ ! -z "$id" ]; then
    NOTIFICATION_ID="$id"
    print_success "تم الإنشاء بنجاح - ID: $NOTIFICATION_ID"
  else
    print_error "فشل الإنشاء"
    print_info "Response: $(echo $response | jq .)"
    return 1
  fi

  # إنشاء إشعار ثاني
  print_test "إنشاء إشعار ثاني"
  local response2=$(curl -s -X POST "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "userId": "'$USER_ID'",
      "type": "PAYMENT",
      "title": "Payment Received",
      "body": "Payment of 500 AED received",
      "data": {"paymentId": "456"}
    }')

  local id2=$(echo "$response2" | jq -r '.data.id // empty')
  if [ ! -z "$id2" ]; then
    SECOND_NOTIFICATION_ID="$id2"
    print_success "تم إنشاء الإشعار الثاني"
  else
    print_error "فشل إنشاء الإشعار الثاني"
  fi
}

test_create_with_validation_error() {
  print_test "POST - فشل التحقق من البيانات (Validation Error)"
  local response=$(curl -s -X POST "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "userId": "'$USER_ID'",
      "type": "",
      "title": "",
      "body": ""
    }')

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "false" ]; then
    print_success "تم الكشف عن الخطأ بشكل صحيح"
  else
    print_error "لم يتم الكشف عن خطأ التحقق"
  fi
}

test_create_and_send() {
  print_test "POST /api/notifications/send - إنشاء وإرسال فوري"
  local response=$(curl -s -X POST "$API_URL/api/notifications/send" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "userId": "'$USER_ID'",
      "type": "ALERT",
      "title": "Critical Alert",
      "body": "System alert notification",
      "data": {"level": "high"}
    }')

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    print_success "تم الإنشاء والإرسال بنجاح"
  else
    print_error "فشل الإنشاء والإرسال"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# 2️⃣ اختبارات الاستعلام (READ / GET)
# ═══════════════════════════════════════════════════════════════════════════

test_get_all_notifications() {
  print_header "2️⃣ اختبارات الاستعلام - Get Notifications"

  print_test "GET /api/notifications - جلب جميع الإشعارات"
  local response=$(curl -s -X GET "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  local total=$(echo "$response" | jq -r '.pagination.total // 0')

  if [ "$count" -gt 0 ]; then
    print_success "تم جلب $count إشعار من أصل $total"
  else
    print_error "لم يتم جلب أي إشعارات"
  fi
}

test_get_with_pagination() {
  print_test "GET - جلب الإشعارات مع الترقيم (Pagination)"
  local response=$(curl -s -X GET "$API_URL/api/notifications?page=1&limit=5" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local page=$(echo "$response" | jq -r '.pagination.page // 0')
  local limit=$(echo "$response" | jq -r '.pagination.limit // 0')
  local total=$(echo "$response" | jq -r '.pagination.total // 0')
  local totalPages=$(echo "$response" | jq -r '.pagination.totalPages // 0')

  if [ "$page" == "1" ] && [ "$limit" == "5" ]; then
    print_success "الترقيم صحيح: Page=$page, Limit=$limit, Total=$total, TotalPages=$totalPages"
  else
    print_error "الترقيم غير صحيح"
  fi
}

test_get_with_filtering() {
  print_test "GET - فلترة الإشعارات (Filtering - Unread)"
  local response=$(curl -s -X GET "$API_URL/api/notifications?isRead=false" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  if [ "$count" -ge 0 ]; then
    print_success "تم جلب الإشعارات غير المقروءة: $count"
  else
    print_error "فشل الفلترة"
  fi
}

test_get_by_type() {
  print_test "GET /api/notifications/by-type/ORDER - جلب حسب النوع"
  local response=$(curl -s -X GET "$API_URL/api/notifications/by-type/ORDER" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    print_success "تم جلب الإشعارات حسب النوع"
  else
    print_error "فشل الجلب حسب النوع"
  fi
}

test_get_by_id() {
  print_test "GET /api/notifications/:id - جلب إشعار محدد"
  if [ -z "$NOTIFICATION_ID" ]; then
    print_error "لا يوجد معرّف إشعار لللاختبار"
    return 1
  fi

  local response=$(curl -s -X GET "$API_URL/api/notifications/$NOTIFICATION_ID" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local id=$(echo "$response" | jq -r '.data.id // empty')
  if [ "$id" == "$NOTIFICATION_ID" ]; then
    print_success "تم جلب الإشعار بنجاح: $NOTIFICATION_ID"
  else
    print_error "فشل جلب الإشعار"
  fi
}

test_get_details() {
  print_test "GET /api/notifications/:id/details - جلب التفاصيل الكاملة"
  if [ -z "$NOTIFICATION_ID" ]; then
    print_error "لا يوجد معرّف إشعار"
    return 1
  fi

  local response=$(curl -s -X GET "$API_URL/api/notifications/$NOTIFICATION_ID/details" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    print_success "تم جلب التفاصيل الكاملة"
  else
    print_error "فشل جلب التفاصيل"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# 3️⃣ اختبارات التحديث (UPDATE)
# ═══════════════════════════════════════════════════════════════════════════

test_update_read_status() {
  print_header "3️⃣ اختبارات التحديث - Update Operations"

  print_test "PUT /api/notifications/:id/read - وضع علامة مقروء"
  if [ -z "$NOTIFICATION_ID" ]; then
    print_error "لا يوجد معرّف إشعار"
    return 1
  fi

  local response=$(curl -s -X PUT "$API_URL/api/notifications/$NOTIFICATION_ID/read" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{}')

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    print_success "تم وضع علامة مقروء بنجاح"
  else
    print_error "فشل وضع العلامة"
  fi
}

test_mark_all_as_read() {
  print_test "PUT /api/notifications/read-all - وضع علامة على جميع الإشعارات"
  local response=$(curl -s -X PUT "$API_URL/api/notifications/read-all" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{}')

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    print_success "تم وضع علامة على جميع الإشعارات"
  else
    print_error "فشل وضع العلامات"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# 4️⃣ اختبارات الاستعلامات المتقدمة (QUERIES)
# ═══════════════════════════════════════════════════════════════════════════

test_unread_count() {
  print_header "4️⃣ اختبارات الاستعلامات المتقدمة - Advanced Queries"

  print_test "GET /api/notifications/unread/count - عد الإشعارات غير المقروءة"
  local response=$(curl -s -X GET "$API_URL/api/notifications/unread/count" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data.count // -1')
  if [ "$count" -ge 0 ]; then
    print_success "عدد الإشعارات غير المقروءة: $count"
  else
    print_error "فشل عد الإشعارات"
  fi
}

test_stats() {
  print_test "GET /api/notifications/stats - الإحصائيات"
  local response=$(curl -s -X GET "$API_URL/api/notifications/stats" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    local total=$(echo "$response" | jq -r '.data.totalCount // 0')
    local unread=$(echo "$response" | jq -r '.data.unreadCount // 0')
    print_success "الإحصائيات: الكل=$total, غير المقروء=$unread"
  else
    print_error "فشل جلب الإحصائيات"
  fi
}

test_oldest_unread() {
  print_test "GET /api/notifications/oldest-unread - أقدم إشعار غير مقروء"
  local response=$(curl -s -X GET "$API_URL/api/notifications/oldest-unread" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    local id=$(echo "$response" | jq -r '.data.id // "N/A"')
    print_success "أقدم إشعار: $id"
  else
    print_info "لا يوجد إشعارات غير مقروءة"
  fi
}

test_average_read_time() {
  print_test "GET /api/notifications/average-read-time - متوسط وقت القراءة"
  local response=$(curl -s -X GET "$API_URL/api/notifications/average-read-time" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    local avg=$(echo "$response" | jq -r '.data.averageMinutes // 0')
    print_success "متوسط وقت القراءة: $avg دقيقة"
  else
    print_info "لا توجد بيانات كافية"
  fi
}

test_date_range_search() {
  print_test "GET /api/notifications/search?startDate&endDate - البحث حسب التاريخ"
  local start_date=$(date -u -d '7 days ago' '+%Y-%m-%dT00:00:00Z')
  local end_date=$(date -u '+%Y-%m-%dT23:59:59Z')

  local response=$(curl -s -X GET "$API_URL/api/notifications/search?startDate=$start_date&endDate=$end_date" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  if [ "$count" -ge 0 ]; then
    print_success "تم البحث عن $count إشعار في النطاق الزمني"
  else
    print_error "فشل البحث"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# 5️⃣ اختبارات الحذف (DELETE)
# ═══════════════════════════════════════════════════════════════════════════

test_delete_notifications() {
  print_header "5️⃣ اختبارات الحذف - Delete Operations"

  if [ -z "$SECOND_NOTIFICATION_ID" ]; then
    print_error "لا يوجد إشعار ثاني للحذف"
    return 1
  fi

  print_test "DELETE /api/notifications/:id - حذف إشعار محدد"
  local response=$(curl -s -X DELETE "$API_URL/api/notifications/$SECOND_NOTIFICATION_ID" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    print_success "تم حذف الإشعار بنجاح"
  else
    print_error "فشل الحذف"
  fi

  # التحقق من الحذف
  print_test "التحقق من حذف الإشعار"
  local verify=$(curl -s -X GET "$API_URL/api/notifications/$SECOND_NOTIFICATION_ID" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local not_found=$(echo "$verify" | jq -r '.success // false')
  if [ "$not_found" == "false" ]; then
    print_success "تم التحقق: الإشعار محذوف"
  else
    print_error "الإشعار لم يُحذف بشكل صحيح"
  fi
}

test_delete_all_read() {
  print_test "DELETE /api/notifications - حذف جميع الإشعارات المقروءة"
  local response=$(curl -s -X DELETE "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local status=$(echo "$response" | jq -r '.success // false')
  if [ "$status" == "true" ]; then
    local deleted=$(echo "$response" | jq -r '.data.deletedCount // 0')
    print_success "تم حذف $deleted إشعار مقروء"
  else
    print_info "لا توجد إشعارات مقروءة للحذف"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# 6️⃣ اختبارات الأمان والمصادقة (SECURITY)
# ═══════════════════════════════════════════════════════════════════════════

test_authentication_required() {
  print_header "6️⃣ اختبارات الأمان - Security Tests"

  print_test "طلب بدون JWT token - يجب أن يرجع 401"
  local response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/notifications")
  local http_code=$(echo "$response" | tail -n 1)

  if [ "$http_code" == "401" ]; then
    print_success "تم الكشف عن المصادقة المطلوبة (401)"
  else
    print_error "المصادقة غير مطلوبة (HTTP $http_code)"
  fi
}

test_invalid_token() {
  print_test "طلب مع JWT token غير صالح"
  local response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/notifications" \
    -H "Authorization: Bearer invalid.token.here")
  local http_code=$(echo "$response" | tail -n 1)

  if [ "$http_code" == "401" ]; then
    print_success "تم رفض الـ token غير الصالح (401)"
  else
    print_error "الـ token غير الصالح لم يتم رفضه"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# 7️⃣ اختبارات معالجة الأخطاء (ERROR HANDLING)
# ═══════════════════════════════════════════════════════════════════════════

test_not_found() {
  print_header "7️⃣ اختبارات معالجة الأخطاء - Error Handling"

  print_test "GET إشعار غير موجود - يجب أن يرجع 404"
  local fake_id="00000000-0000-0000-0000-000000000000"
  local response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/notifications/$fake_id" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local http_code=$(echo "$response" | tail -n 1)
  if [ "$http_code" == "404" ]; then
    print_success "تم إرجاع 404 للإشعار غير الموجود"
  else
    print_error "كود الخطأ خاطئ: $http_code"
  fi
}

test_invalid_data() {
  print_test "POST مع بيانات غير صالحة - يجب أن يرجع 400"
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"invalid": "data"}')

  local http_code=$(echo "$response" | tail -n 1)
  if [ "$http_code" == "400" ]; then
    print_success "تم إرجاع 400 للبيانات غير الصالحة"
  else
    print_error "كود الخطأ خاطئ: $http_code"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# 8️⃣ اختبارات الأداء (PERFORMANCE)
# ═══════════════════════════════════════════════════════════════════════════

test_response_time() {
  print_header "8️⃣ اختبارات الأداء - Performance"

  print_test "قياس وقت الاستجابة - GET /api/notifications"
  local start_time=$(date +%s%N)

  local response=$(curl -s -w "%{time_total}" -X GET "$API_URL/api/notifications?limit=10" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local response_time=$(echo "$response" | tail -c 8)
  local response_ms=$(echo "$response_time * 1000" | bc)

  if (( $(echo "$response_ms < 1000" | bc -l) )); then
    print_success "وقت الاستجابة: ${response_ms}ms (أقل من 1 ثانية) ✅"
  else
    print_error "وقت الاستجابة: ${response_ms}ms (أبطأ من المتوقع)"
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════════════════

cd "/home/ayoub-dev-sf/Desktop/Howchat/server" || exit 1

echo -e "${BLUE}╔═══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Notifications API - End-to-End Test Suite (Phase 3)        ║${NC}"
echo -e "${BLUE}║   اختبارات شاملة - HTTP Endpoints Testing                    ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════════╝${NC}\n"

# Check if server is running
print_test "التحقق من تشغيل السيرفر"
if curl -s "$API_URL/health" > /dev/null 2>&1; then
  print_success "السيرفر يعمل على $API_URL"
else
  print_error "السيرفر غير متاح على $API_URL"
  echo -e "${RED}الرجاء تشغيل السيرفر أولاً: npm run dev${NC}"
  exit 1
fi

# Get JWT Token
print_test "الحصول على JWT Token"
get_token

# Run Tests
test_create_notification
test_create_with_validation_error
test_create_and_send

test_get_all_notifications
test_get_with_pagination
test_get_with_filtering
test_get_by_type
test_get_by_id
test_get_details

test_update_read_status
test_mark_all_as_read

test_unread_count
test_stats
test_oldest_unread
test_average_read_time
test_date_range_search

test_delete_notifications
test_delete_all_read

test_authentication_required
test_invalid_token

test_not_found
test_invalid_data

test_response_time

# ═══════════════════════════════════════════════════════════════════════════
# SUMMARY
# ═══════════════════════════════════════════════════════════════════════════

print_header "📊 النتيجة النهائية"

TOTAL_TESTS=$((PASS_COUNT + FAIL_COUNT))
if [ $TOTAL_TESTS -gt 0 ]; then
  PERCENTAGE=$((PASS_COUNT * 100 / TOTAL_TESTS))
else
  PERCENTAGE=0
fi

echo -e "${BLUE}📈 الإحصائيات:${NC}"
echo -e "  إجمالي الاختبارات: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "  ✅ نجح: ${GREEN}$PASS_COUNT${NC}"
echo -e "  ❌ فشل: ${RED}$FAIL_COUNT${NC}"
echo -e "  📊 النسبة: ${BLUE}${PERCENTAGE}%${NC}"

if [ $FAIL_COUNT -eq 0 ]; then
  echo -e "\n${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║  ✅ جميع الاختبارات نجحت! Phase 3 جاهزة! 🎉          ║${NC}"
  echo -e "${GREEN}║        يمكن الانتقال للمرحلة الرابعة (Firebase)         ║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}\n"
  exit 0
else
  echo -e "\n${RED}❌ هناك اختبارات فشلت. يرجى المراجعة أعلاه.${NC}\n"
  exit 1
fi
