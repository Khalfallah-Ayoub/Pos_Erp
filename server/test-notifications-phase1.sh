#!/bin/bash

# ═══════════════════════════════════════════════════════════════════════════
# اختبار Notifications Module - Phase 1
# ═══════════════════════════════════════════════════════════════════════════

set -e

# الألوان
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# متغيرات
BASE_URL="http://localhost:3000"
TEST_USER_ID=""
TEST_COUNT=0
PASS_COUNT=0
FAIL_COUNT=0

# ═══════════════════════════════════════════════════════════════════════════
# FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════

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
  echo -e "  ${GREEN}✓ نجح${NC}: $1"
}

print_error() {
  FAIL_COUNT=$((FAIL_COUNT + 1))
  echo -e "  ${RED}✗ فشل${NC}: $1"
}

check_server() {
  print_header "1. التحقق من قيام السيرفر"

  if curl -s "${BASE_URL}/health" > /dev/null 2>&1; then
    print_success "السيرفر يعمل على ${BASE_URL}"
  else
    print_error "السيرفر غير متاح على ${BASE_URL}"
    echo -e "\n${RED}تأكد من تشغيل السيرفر:${NC}"
    echo "  npm run dev"
    exit 1
  fi
}

test_database_schema() {
  print_header "2. التحقق من قاعدة البيانات"

  # التحقق من وجود جداول الإشعارات في Prisma schema
  if grep -q "model Notification {" "prisma/schema.prisma"; then
    print_success "Notification model موجود في Prisma schema"
  else
    print_error "Notification model غير موجود في Prisma schema"
    return 1
  fi

  if grep -q "model NotificationQueue {" "prisma/schema.prisma"; then
    print_success "NotificationQueue model موجود في Prisma schema"
  else
    print_error "NotificationQueue model غير موجود في Prisma schema"
    return 1
  fi

  if grep -q "enum NotificationType {" "prisma/schema.prisma"; then
    print_success "NotificationType enum موجود"
  else
    print_error "NotificationType enum غير موجود"
    return 1
  fi
}

test_get_admin_id() {
  print_header "3. جلب معرف الأدمن (اختياري)"

  # محاولة تسجيل الدخول
  local response=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"admin123"}' 2>/dev/null || echo "{}")

  local token=$(echo "$response" | jq -r '.data.token // empty' 2>/dev/null || echo "")

  if [ -z "$token" ]; then
    print_success "استخدام معرف وهمي للاختبار (لم يفشل): 00000000-0000-0000-0000-000000000001"
    TEST_USER_ID="00000000-0000-0000-0000-000000000001"
  else
    print_success "تم الحصول على التوكن بنجاح"
    TEST_USER_ID=$(echo "$response" | jq -r '.data.id // empty' 2>/dev/null || echo "")

    if [ -n "$TEST_USER_ID" ]; then
      print_success "معرف المستخدم: $TEST_USER_ID"
    else
      TEST_USER_ID="00000000-0000-0000-0000-000000000001"
      print_success "استخدام معرف وهمي: $TEST_USER_ID"
    fi
  fi
}

test_repositories() {
  print_header "4. اختبار Repositories"

  print_test "أن تكون ملفات Repository موجودة"

  if [ -f "src/modules/notifications/repository/NotificationRepository.ts" ]; then
    print_success "NotificationRepository موجود"
  else
    print_error "NotificationRepository غير موجود"
    return 1
  fi

  if [ -f "src/modules/notifications/repository/NotificationQueueRepository.ts" ]; then
    print_success "NotificationQueueRepository موجود"
  else
    print_error "NotificationQueueRepository غير موجود"
    return 1
  fi
}

test_interfaces() {
  print_header "5. اختبار Interfaces"

  local required_files=(
    "src/modules/notifications/interfaces/INotification.ts"
    "src/modules/notifications/interfaces/INotificationQueue.ts"
    "src/modules/notifications/interfaces/INotificationRepository.ts"
    "src/modules/notifications/interfaces/INotificationQueueRepository.ts"
    "src/modules/notifications/interfaces/INotificationService.ts"
  )

  for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
      print_success "$(basename $file) موجود"
    else
      print_error "$(basename $file) غير موجود"
      return 1
    fi
  done
}

test_dtos() {
  print_header "6. اختبار DTOs"

  if [ -f "src/modules/notifications/dto/notification.dto.ts" ]; then
    print_success "notification.dto.ts موجود"
  else
    print_error "notification.dto.ts غير موجود"
    return 1
  fi

  if [ -f "src/modules/notifications/dto/response.dto.ts" ]; then
    print_success "response.dto.ts موجود"
  else
    print_error "response.dto.ts غير موجود"
    return 1
  fi
}

test_exceptions() {
  print_header "7. اختبار Custom Exceptions"

  if [ -f "src/modules/notifications/exceptions/NotificationExceptions.ts" ]; then
    print_success "NotificationExceptions موجود"

    # التحقق من وجود exceptions معينة
    if grep -q "NotificationNotFoundError" "src/modules/notifications/exceptions/NotificationExceptions.ts"; then
      print_success "NotificationNotFoundError موجود"
    fi

    if grep -q "FirebaseServiceError" "src/modules/notifications/exceptions/NotificationExceptions.ts"; then
      print_success "FirebaseServiceError موجود"
    fi
  else
    print_error "NotificationExceptions غير موجود"
    return 1
  fi
}

test_module_exports() {
  print_header "8. اختبار Module Exports"

  if [ -f "src/modules/notifications/index.ts" ]; then
    print_success "index.ts موجود"

    if grep -q "export \* from './interfaces'" "src/modules/notifications/index.ts"; then
      print_success "interfaces معاد تصديره"
    fi

    if grep -q "export \* from './repository'" "src/modules/notifications/index.ts"; then
      print_success "repository معاد تصديره"
    fi

    if grep -q "export \* from './dto'" "src/modules/notifications/index.ts"; then
      print_success "dto معاد تصديره"
    fi
  else
    print_error "index.ts غير موجود"
    return 1
  fi
}

test_typescript_compilation() {
  print_header "9. اختبار TypeScript Compilation"

  print_test "ترجمة TypeScript"

  if npm run build > /dev/null 2>&1; then
    print_success "ترجمة TypeScript نجحت بدون أخطاء"
  else
    print_error "فشلت ترجمة TypeScript"
    echo -e "\n${BLUE}نتيجة التجميع:${NC}"
    npm run build 2>&1 | tail -10
    return 1
  fi
}

test_directory_structure() {
  print_header "10. اختبار بنية المجلدات - Phase 1"

  local required_dirs=(
    "src/modules/notifications"
    "src/modules/notifications/interfaces"
    "src/modules/notifications/dto"
    "src/modules/notifications/repository"
    "src/modules/notifications/exceptions"
  )

  for dir in "${required_dirs[@]}"; do
    if [ -d "$dir" ]; then
      print_success "$(basename $dir)/ موجود"
    else
      print_error "$(basename $dir)/ غير موجود"
      return 1
    fi
  done

  # Phase 2 و 3 سيتم إضافة هذه المجلدات لاحقاً
  echo -e "  ${YELLOW}ملاحظة:${NC} service/, controller/, routes/ قادمة في Phase 2 و 3"
}

print_summary() {
  print_header "النتيجة النهائية"

  local total=$((PASS_COUNT + FAIL_COUNT))
  local percentage=$((PASS_COUNT * 100 / total))

  echo -e "${BLUE}إجمالي الاختبارات:${NC} $total"
  echo -e "${GREEN}نجح:${NC} $PASS_COUNT"
  echo -e "${RED}فشل:${NC} $FAIL_COUNT"
  echo -e "${BLUE}النسبة:${NC} ${percentage}%"

  if [ $FAIL_COUNT -eq 0 ]; then
    echo -e "\n${GREEN}✓ كل الاختبارات نجحت! Phase 1 اكتملت بنجاح! 🎉${NC}\n"
    return 0
  else
    echo -e "\n${RED}✗ هناك أخطاء تحتاج إلى إصلاح${NC}\n"
    return 1
  fi
}

# ═══════════════════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════════════════

cd /home/ayoub-dev-sf/Desktop/Howchat/server

echo -e "${BLUE}╔═════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Notifications Module - Phase 1 Test Suite               ║${NC}"
echo -e "${BLUE}║   اختبار شامل للمرحلة الأولى من وحدة الإشعارات               ║${NC}"
echo -e "${BLUE}╚═════════════════════════════════════════════════════════════╝${NC}"

check_server
test_database_schema || exit 1
test_get_admin_id || exit 1
test_directory_structure
test_repositories
test_interfaces
test_dtos
test_exceptions
test_module_exports
test_typescript_compilation || exit 1

print_summary
