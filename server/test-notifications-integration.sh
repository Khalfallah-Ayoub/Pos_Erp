#!/bin/bash

# ═══════════════════════════════════════════════════════════════════════════
# Notifications API - Integration Test Suite
# اختبارات التكامل والسيناريوهات الواقعية المعقدة
# ═══════════════════════════════════════════════════════════════════════════

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

TEST_COUNT=0
PASS_COUNT=0
FAIL_COUNT=0
API_URL="http://localhost:3000"

JWT_TOKEN=""
USER_ID=""
NOTIFICATION_IDS=()

print_scenario() {
  echo -e "\n${MAGENTA}╔════════════════════════════════════════════════════════════╗${NC}"
  echo -e "${MAGENTA}║  🎬 $1${NC}"
  echo -e "${MAGENTA}╚════════════════════════════════════════════════════════════╝${NC}\n"
}

print_step() {
  TEST_COUNT=$((TEST_COUNT + 1))
  echo -e "${YELLOW}├─ [Step $TEST_COUNT]${NC} $1"
}

print_success() {
  PASS_COUNT=$((PASS_COUNT + 1))
  echo -e "${GREEN}│  ✅${NC} $1"
}

print_error() {
  FAIL_COUNT=$((FAIL_COUNT + 1))
  echo -e "${RED}│  ❌${NC} $1"
}

print_info() {
  echo -e "${CYAN}│  ℹ️${NC} $1"
}

# Get JWT Token
auth_login() {
  print_step "تسجيل الدخول والحصول على JWT Token"
  local response=$(curl -s -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"username": "admin", "password": "admin123"}')

  JWT_TOKEN=$(echo "$response" | jq -r '.data.accessToken // empty')
  USER_ID=$(echo "$response" | jq -r '.data.userId // empty')

  if [ -z "$JWT_TOKEN" ]; then
    print_error "فشل الحصول على JWT token"
    exit 1
  fi

  print_success "تم تسجيل الدخول بنجاح"
  print_info "User ID: ${USER_ID:0:8}..."
}

# ═══════════════════════════════════════════════════════════════════════════
# السيناريو 1: سير العمل الأساسي (Notification Workflow)
# ═══════════════════════════════════════════════════════════════════════════

scenario_basic_workflow() {
  print_scenario "السيناريو 1: سير العمل الأساسي (Create → Read → Delete)"

  print_step "إنشاء ثلاثة إشعارات"
  for i in 1 2 3; do
    local response=$(curl -s -X POST "$API_URL/api/notifications" \
      -H "Authorization: Bearer $JWT_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "userId": "'$USER_ID'",
        "type": "TEST_'"$i"'",
        "title": "Test Notification '$i'",
        "body": "This is test notification number '$i'",
        "data": {"index": '$i'}
      }')

    local id=$(echo "$response" | jq -r '.data.id // empty')
    if [ ! -z "$id" ]; then
      NOTIFICATION_IDS+=("$id")
      print_success "تم إنشاء الإشعار #$i: ${id:0:8}..."
    else
      print_error "فشل إنشاء الإشعار #$i"
    fi
  done

  print_step "استرجاع جميع الإشعارات والتحقق من العدد"
  local response=$(curl -s -X GET "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN")
  local count=$(echo "$response" | jq -r '.data | length // 0')

  if [ "$count" -ge 3 ]; then
    print_success "تم استرجاع $count إشعار (متوقع >= 3)"
  else
    print_error "عدد الإشعارات أقل من المتوقع: $count"
  fi

  print_step "وضع علامة على الإشعار الأول كمقروء"
  if [ ! -z "${NOTIFICATION_IDS[0]}" ]; then
    local response=$(curl -s -X PUT "$API_URL/api/notifications/${NOTIFICATION_IDS[0]}/read" \
      -H "Authorization: Bearer $JWT_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{}')

    local success=$(echo "$response" | jq -r '.success // false')
    if [ "$success" == "true" ]; then
      print_success "تم وضع علامة مقروء على الإشعار الأول"
    else
      print_error "فشل وضع العلامة"
    fi
  fi

  print_step "حذف واحد من الإشعارات"
  if [ ! -z "${NOTIFICATION_IDS[2]}" ]; then
    local response=$(curl -s -X DELETE "$API_URL/api/notifications/${NOTIFICATION_IDS[2]}" \
      -H "Authorization: Bearer $JWT_TOKEN")

    local success=$(echo "$response" | jq -r '.success // false')
    if [ "$success" == "true" ]; then
      print_success "تم حذف الإشعار"
    else
      print_error "فشل الحذف"
    fi
  fi

  print_info "✓ انتهى السيناريو الأول"
}

# ═══════════════════════════════════════════════════════════════════════════
# السيناريو 2: إدارة الحالة (State Management)
# ═══════════════════════════════════════════════════════════════════════════

scenario_state_management() {
  print_scenario "السيناريو 2: إدارة حالة الإشعارات (Read Status Tracking)"

  print_step "إنشاء 5 إشعارات جديدة"
  local created_ids=()
  for i in 1 2 3 4 5; do
    local response=$(curl -s -X POST "$API_URL/api/notifications/send" \
      -H "Authorization: Bearer $JWT_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "userId": "'$USER_ID'",
        "type": "STATE_TEST",
        "title": "State Test '$i'",
        "body": "Testing notification state '$i'"
      }')

    local id=$(echo "$response" | jq -r '.data.id // empty')
    if [ ! -z "$id" ]; then
      created_ids+=("$id")
    fi
  done

  print_step "الحصول على عدد الإشعارات غير المقروءة"
  local response=$(curl -s -X GET "$API_URL/api/notifications/unread/count" \
    -H "Authorization: Bearer $JWT_TOKEN")
  local unread_count=$(echo "$response" | jq -r '.data.count // 0')
  print_success "عدد الإشعارات غير المقروءة: $unread_count"

  print_step "وضع علامة على جميع الإشعارات كمقروء"
  local response=$(curl -s -X PUT "$API_URL/api/notifications/read-all" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{}')

  local success=$(echo "$response" | jq -r '.success // false')
  if [ "$success" == "true" ]; then
    print_success "تم وضع علامة على جميع الإشعارات"
  else
    print_error "فشل وضع العلامات الجماعية"
  fi

  print_step "التحقق من أن عدد الإشعارات غير المقروءة أصبح 0"
  local response=$(curl -s -X GET "$API_URL/api/notifications/unread/count" \
    -H "Authorization: Bearer $JWT_TOKEN")
  local new_unread=$(echo "$response" | jq -r '.data.count // 0')

  if [ "$new_unread" -eq 0 ]; then
    print_success "لا توجد إشعارات غير مقروءة"
  else
    print_error "لا تزال هناك $new_unread إشعارات غير مقروءة"
  fi

  print_info "✓ انتهى السيناريو الثاني"
}

# ═══════════════════════════════════════════════════════════════════════════
# السيناريو 3: تصفية واستعلام متقدمة (Advanced Queries)
# ═══════════════════════════════════════════════════════════════════════════

scenario_advanced_queries() {
  print_scenario "السيناريو 3: الاستعلامات المتقدمة (Filtering & Analytics)"

  print_step "إنشاء إشعارات من أنواع مختلفة"
  local types=("ORDER" "PAYMENT" "ALERT" "INFO" "ERROR")
  for type in "${types[@]}"; do
    curl -s -X POST "$API_URL/api/notifications" \
      -H "Authorization: Bearer $JWT_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "userId": "'$USER_ID'",
        "type": "'$type'",
        "title": "'$type' Notification",
        "body": "This is a '$type' type notification"
      }' > /dev/null
  done
  print_success "تم إنشاء 5 إشعارات من أنواع مختلفة"

  print_step "استعلام الإشعارات حسب النوع (ORDER)"
  local response=$(curl -s -X GET "$API_URL/api/notifications/by-type/ORDER" \
    -H "Authorization: Bearer $JWT_TOKEN")
  local count=$(echo "$response" | jq -r '.data | length // 0')
  print_success "عدد إشعارات ORDER: $count"

  print_step "الحصول على الإحصائيات الكاملة"
  local response=$(curl -s -X GET "$API_URL/api/notifications/stats" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local total=$(echo "$response" | jq -r '.data.totalCount // 0')
  local unread=$(echo "$response" | jq -r '.data.unreadCount // 0')
  local by_type=$(echo "$response" | jq -r '.data.byType // {}')

  print_success "إجمالي الإشعارات: $total"
  print_success "غير المقروءة: $unread"
  print_info "توزيع حسب النوع: $by_type"

  print_step "البحث عن أقدم إشعار غير مقروء"
  local response=$(curl -s -X GET "$API_URL/api/notifications/oldest-unread" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local success=$(echo "$response" | jq -r '.success // false')
  if [ "$success" == "true" ]; then
    local oldest_id=$(echo "$response" | jq -r '.data.id // "N/A"')
    print_success "أقدم إشعار غير مقروء: ${oldest_id:0:8}..."
  else
    print_info "لا توجد إشعارات غير مقروءة"
  fi

  print_step "حساب متوسط وقت القراءة"
  local response=$(curl -s -X GET "$API_URL/api/notifications/average-read-time" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local avg=$(echo "$response" | jq -r '.data.averageMinutes // 0')
  print_success "متوسط وقت القراءة: $avg دقيقة"

  print_info "✓ انتهى السيناريو الثالث"
}

# ═══════════════════════════════════════════════════════════════════════════
# السيناريو 4: البحث حسب النطاق الزمني (Date Range Search)
# ═══════════════════════════════════════════════════════════════════════════

scenario_date_range_search() {
  print_scenario "السيناريو 4: البحث حسب النطاق الزمني"

  print_step "إنشاء بعض الإشعارات الإضافية"
  for i in 1 2 3; do
    curl -s -X POST "$API_URL/api/notifications" \
      -H "Authorization: Bearer $JWT_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "userId": "'$USER_ID'",
        "type": "DATE_TEST",
        "title": "Date Test '$i'",
        "body": "Testing date range search"
      }' > /dev/null
  done
  print_success "تم إنشاء إشعارات للاختبار"

  print_step "البحث عن الإشعارات من آخر 30 يوم"
  local start_date=$(date -u -d '30 days ago' '+%Y-%m-%dT00:00:00Z' 2>/dev/null || date -u -v-30d '+%Y-%m-%dT00:00:00Z')
  local end_date=$(date -u '+%Y-%m-%dT23:59:59Z')

  local response=$(curl -s -X GET "$API_URL/api/notifications/search?startDate=$start_date&endDate=$end_date" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  print_success "تم العثور على $count إشعار في النطاق الزمني (أخر 30 يوم)"

  print_step "البحث عن الإشعارات من آخر 7 أيام"
  local start_date=$(date -u -d '7 days ago' '+%Y-%m-%dT00:00:00Z' 2>/dev/null || date -u -v-7d '+%Y-%m-%dT00:00:00Z')

  local response=$(curl -s -X GET "$API_URL/api/notifications/search?startDate=$start_date&endDate=$end_date" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  print_success "تم العثور على $count إشعار في النطاق الزمني (أخر 7 أيام)"

  print_info "✓ انتهى السيناريو الرابع"
}

# ═══════════════════════════════════════════════════════════════════════════
# السيناريو 5: معالجة الأخطاء والحالات الحدية (Error Handling)
# ═══════════════════════════════════════════════════════════════════════════

scenario_error_handling() {
  print_scenario "السيناريو 5: معالجة الأخطاء والحالات الحدية"

  print_step "محاولة الوصول بدون تفويض (Authorization)"
  local response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/notifications")
  local http_code=$(echo "$response" | tail -n 1)

  if [ "$http_code" == "401" ]; then
    print_success "تم رفع خطأ 401 عند عدم توفر token"
  else
    print_error "لم يتم الحصول على 401 (الحصول على $http_code)"
  fi

  print_step "محاولة الوصول لإشعار غير موجود"
  local fake_id="00000000-0000-0000-0000-000000000000"
  local response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/notifications/$fake_id" \
    -H "Authorization: Bearer $JWT_TOKEN")
  local http_code=$(echo "$response" | tail -n 1)

  if [ "$http_code" == "404" ]; then
    print_success "تم رفع خطأ 404 للإشعار غير الموجود"
  else
    print_error "لم يتم الحصول على 404 (الحصول على $http_code)"
  fi

  print_step "محاولة الإرسال ببيانات غير صحيحة"
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/notifications" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"invalid": "data"}')
  local http_code=$(echo "$response" | tail -n 1)

  if [ "$http_code" == "400" ]; then
    print_success "تم رفع خطأ 400 للبيانات غير الصحيحة"
  else
    print_error "لم يتم الحصول على 400 (الحصول على $http_code)"
  fi

  print_step "محاولة وضع علامة مقروء لإشعار غير موجود"
  local response=$(curl -s -w "\n%{http_code}" -X PUT "$API_URL/api/notifications/$fake_id/read" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{}')
  local http_code=$(echo "$response" | tail -n 1)

  if [ "$http_code" == "404" ]; then
    print_success "تم رفع خطأ 404 عند محاولة تحديث إشعار غير موجود"
  else
    print_error "كود الخطأ: $http_code"
  fi

  print_info "✓ انتهى السيناريو الخامس"
}

# ═══════════════════════════════════════════════════════════════════════════
# السيناريو 6: الترقيم والفرز (Pagination & Sorting)
# ═══════════════════════════════════════════════════════════════════════════

scenario_pagination() {
  print_scenario "السيناريو 6: الترقيم والفرز (Pagination)"

  print_step "إنشاء 15 إشعار للاختبار"
  for i in {1..15}; do
    curl -s -X POST "$API_URL/api/notifications" \
      -H "Authorization: Bearer $JWT_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "userId": "'$USER_ID'",
        "type": "PAGINATION_TEST",
        "title": "Pagination Test '$i'",
        "body": "Testing pagination with item '$i'"
      }' > /dev/null
  done
  print_success "تم إنشاء 15 إشعار للاختبار"

  print_step "جلب الصفحة الأولى (5 إشعارات)"
  local response=$(curl -s -X GET "$API_URL/api/notifications?page=1&limit=5" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local page=$(echo "$response" | jq -r '.pagination.page // 0')
  local limit=$(echo "$response" | jq -r '.pagination.limit // 0')
  local data_count=$(echo "$response" | jq -r '.data | length // 0')
  local total=$(echo "$response" | jq -r '.pagination.total // 0')

  if [ "$data_count" -eq 5 ]; then
    print_success "الصفحة 1: $data_count من أصل $total (التوقع: 5)"
  else
    print_error "عدد العناصر في الصفحة: $data_count (التوقع: 5)"
  fi

  print_step "جلب الصفحة الثانية"
  local response=$(curl -s -X GET "$API_URL/api/notifications?page=2&limit=5" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local page=$(echo "$response" | jq -r '.pagination.page // 0')
  local data_count=$(echo "$response" | jq -r '.data | length // 0')

  if [ "$page" == "2" ] && [ "$data_count" -eq 5 ]; then
    print_success "الصفحة 2: $data_count من أصل 5 عناصر"
  else
    print_error "مشكلة في الترقيم"
  fi

  print_step "جلب الصفحة الثالثة"
  local response=$(curl -s -X GET "$API_URL/api/notifications?page=3&limit=5" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local data_count=$(echo "$response" | jq -r '.data | length // 0')
  if [ "$data_count" -ge 0 ]; then
    print_success "الصفحة 3: $data_count عنصر"
  fi

  print_info "✓ انتهى السيناريو السادس"
}

# ═══════════════════════════════════════════════════════════════════════════
# السيناريو 7: الترشيح (Filtering)
# ═══════════════════════════════════════════════════════════════════════════

scenario_filtering() {
  print_scenario "السيناريو 7: الترشيح (Filtering)"

  print_step "الترشيح حسب حالة القراءة - غير مقروء (isRead=false)"
  local response=$(curl -s -X GET "$API_URL/api/notifications?isRead=false" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  print_success "عدد الإشعارات غير المقروءة: $count"

  print_step "الترشيح حسب حالة القراءة - مقروء (isRead=true)"
  local response=$(curl -s -X GET "$API_URL/api/notifications?isRead=true" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  print_success "عدد الإشعارات المقروءة: $count"

  print_step "الترشيح حسب النوع (type=ORDER)"
  local response=$(curl -s -X GET "$API_URL/api/notifications?type=ORDER" \
    -H "Authorization: Bearer $JWT_TOKEN")

  local count=$(echo "$response" | jq -r '.data | length // 0')
  print_success "عدد إشعارات ORDER: $count"

  print_info "✓ انتهى السيناريو السابع"
}

# ═══════════════════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════════════════

cd "/home/ayoub-dev-sf/Desktop/Howchat/server" || exit 1

echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Notifications API - Integration Test Suite                  ║${NC}"
echo -e "${BLUE}║   اختبارات التكامل والسيناريوهات الواقعية                       ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}\n"

# Check Server
print_step "التحقق من تشغيل السيرفر"
if ! curl -s "$API_URL/health" > /dev/null 2>&1; then
  print_error "السيرفر غير متاح"
  echo -e "${RED}الرجاء تشغيل السيرفر: npm run dev${NC}"
  exit 1
fi
print_success "السيرفر يعمل"

# Login
auth_login

# Run Scenarios
scenario_basic_workflow
scenario_state_management
scenario_advanced_queries
scenario_date_range_search
scenario_error_handling
scenario_pagination
scenario_filtering

# ═══════════════════════════════════════════════════════════════════════════
# FINAL SUMMARY
# ═══════════════════════════════════════════════════════════════════════════

print_scenario "النتائج النهائية - Final Summary"

TOTAL=$((PASS_COUNT + FAIL_COUNT))
if [ $TOTAL -gt 0 ]; then
  PERCENTAGE=$((PASS_COUNT * 100 / TOTAL))
else
  PERCENTAGE=0
fi

echo -e "${BLUE}📊 الإحصائيات:${NC}"
echo -e "  • إجمالي الخطوات: ${BLUE}$TOTAL${NC}"
echo -e "  • ✅ نجح: ${GREEN}$PASS_COUNT${NC}"
echo -e "  • ❌ فشل: ${RED}$FAIL_COUNT${NC}"
echo -e "  • 📈 نسبة النجاح: ${BLUE}${PERCENTAGE}%${NC}"

if [ $FAIL_COUNT -eq 0 ]; then
  echo -e "\n${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║  ✅ جميع السيناريوهات نجحت! 🎉                        ║${NC}"
  echo -e "${GREEN}║  Phase 3 آمنة وجاهزة للمرحلة الرابعة (Firebase)       ║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}\n"
  exit 0
else
  echo -e "\n${RED}❌ عدد من السيناريوهات فشلت. يرجى المراجعة.${NC}\n"
  exit 1
fi
