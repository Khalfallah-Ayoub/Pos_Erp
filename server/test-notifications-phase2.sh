#!/bin/bash

# ═══════════════════════════════════════════════════════════════════════════
# Notifications Module - Phase 2 Test Suite
# اختبار طبقة الخدمات (Service Layer)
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

# ═══════════════════════════════════════════════════════════════════════════
# TESTS
# ═══════════════════════════════════════════════════════════════════════════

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

test_service_files() {
  print_header "2. اختبار ملفات الخدمات (Service Files)"

  print_test "أن تكون ملفات الخدمات موجودة"

  if [ -f "src/modules/notifications/service/NotificationService.ts" ]; then
    print_success "NotificationService موجود"
  else
    print_error "NotificationService غير موجود"
    return 1
  fi

  if [ -f "src/modules/notifications/service/NotificationQueueService.ts" ]; then
    print_success "NotificationQueueService موجود"
  else
    print_error "NotificationQueueService غير موجود"
    return 1
  fi

  if [ -f "src/modules/notifications/service/NotificationRetryScheduler.ts" ]; then
    print_success "NotificationRetryScheduler موجود"
  else
    print_error "NotificationRetryScheduler غير موجود"
    return 1
  fi

  if [ -f "src/modules/notifications/service/NotificationCleanupScheduler.ts" ]; then
    print_success "NotificationCleanupScheduler موجود"
  else
    print_error "NotificationCleanupScheduler غير موجود"
    return 1
  fi
}

test_service_methods() {
  print_header "3. اختبار وجود Methods في الخدمات"

  print_test "Notification Service Methods (8)"

  if grep -q "async create(" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "create() method موجود"
  else
    print_error "create() method غير موجود"
    return 1
  fi

  if grep -q "async createAndSend(" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "createAndSend() method موجود"
  else
    print_error "createAndSend() method غير موجود"
    return 1
  fi

  if grep -q "async markAsRead(" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "markAsRead() method موجود"
  else
    print_error "markAsRead() method غير موجود"
    return 1
  fi

  if grep -q "async markAllAsRead(" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "markAllAsRead() method موجود"
  else
    print_error "markAllAsRead() method غير موجود"
    return 1
  fi

  if grep -q "async getUserNotifications(" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "getUserNotifications() method موجود"
  else
    print_error "getUserNotifications() method غير موجود"
    return 1
  fi

  if grep -q "async getStats(" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "getStats() method موجود"
  else
    print_error "getStats() method غير موجود"
    return 1
  fi

  print_test "Notification Queue Service Methods"

  if grep -q "async processQueue(" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "processQueue() method موجود"
  else
    print_error "processQueue() method غير موجود"
    return 1
  fi

  if grep -q "async retryFailedNotifications(" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "retryFailedNotifications() method موجود"
  else
    print_error "retryFailedNotifications() method غير موجود"
    return 1
  fi

  if grep -q "calculateExponentialBackoff(" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "calculateExponentialBackoff() method موجود"
  else
    print_error "calculateExponentialBackoff() method غير موجود"
    return 1
  fi

  if grep -q "async cleanupAbandoned(" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "cleanupAbandoned() method موجود"
  else
    print_error "cleanupAbandoned() method غير موجود"
    return 1
  fi
}

test_scheduler_classes() {
  print_header "4. اختبار Scheduler Classes"

  print_test "Retry Scheduler Methods"

  if grep -q "startRetryJob()" "src/modules/notifications/service/NotificationRetryScheduler.ts"; then
    print_success "startRetryJob() method موجود"
  else
    print_error "startRetryJob() method غير موجود"
    return 1
  fi

  if grep -q "stopRetryJob()" "src/modules/notifications/service/NotificationRetryScheduler.ts"; then
    print_success "stopRetryJob() method موجود"
  else
    print_error "stopRetryJob() method غير موجود"
    return 1
  fi

  print_test "Cleanup Scheduler Methods"

  if grep -q "startCleanupJob()" "src/modules/notifications/service/NotificationCleanupScheduler.ts"; then
    print_success "startCleanupJob() method موجود"
  else
    print_error "startCleanupJob() method غير موجود"
    return 1
  fi

  if grep -q "stopCleanupJob()" "src/modules/notifications/service/NotificationCleanupScheduler.ts"; then
    print_success "stopCleanupJob() method موجود"
  else
    print_error "stopCleanupJob() method غير موجود"
    return 1
  fi
}

test_exponential_backoff() {
  print_header "5. اختبار Exponential Backoff Logic"

  print_test "الصيغة الرياضية صحيحة: 2^(attempts-1) * 60"

  # التحقق من وجود الصيغة
  if grep -q "Math.pow(2, validAttempt - 1) \* 60" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "صيغة Exponential Backoff صحيحة"
  else
    print_error "صيغة Exponential Backoff غير صحيحة"
    return 1
  fi

  # التحقق من الحد الأقصى
  if grep -q "const maxDelay = 1000 \* 60" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "حد أقصى للتأخير محدد (1000 دقيقة)"
  else
    print_error "حد أقصى للتأخير غير محدد"
    return 1
  fi
}

test_dependency_injection() {
  print_header "6. اختبار Dependency Injection"

  print_test "الخدمات تقبل المستودعات في Constructor"

  if grep -q "constructor(.*Repository" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "NotificationService يقبل Repository في Constructor"
  else
    print_error "NotificationService لا يقبل Repository"
    return 1
  fi

  if grep -q "constructor(private readonly queueService" "src/modules/notifications/service/NotificationRetryScheduler.ts"; then
    print_success "NotificationRetryScheduler يقبل QueueService"
  else
    print_error "NotificationRetryScheduler لا يقبل QueueService"
    return 1
  fi
}

test_error_handling() {
  print_header "7. اختبار Error Handling"

  print_test "الخدمات تستخدم Custom Exceptions"

  if grep -q "NotificationNotFoundError" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "NotificationNotFoundError مستخدم"
  else
    print_error "NotificationNotFoundError غير مستخدم"
    return 1
  fi

  if grep -q "throw new NotificationQueueError" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "NotificationQueueError مستخدم"
  else
    print_error "NotificationQueueError غير مستخدم"
    return 1
  fi

  if grep -q "throw new InvalidNotificationDataError" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "InvalidNotificationDataError مستخدم"
  else
    print_error "InvalidNotificationDataError غير مستخدم"
    return 1
  fi
}

test_service_exports() {
  print_header "8. اختبار Service Module Exports"

  if [ -f "src/modules/notifications/service/index.ts" ]; then
    print_success "service/index.ts موجود"

    if grep -q "export.*NotificationService" "src/modules/notifications/service/index.ts"; then
      print_success "NotificationService معاد تصديره"
    else
      print_error "NotificationService غير معاد تصديره"
      return 1
    fi

    if grep -q "export.*NotificationQueueService" "src/modules/notifications/service/index.ts"; then
      print_success "NotificationQueueService معاد تصديره"
    else
      print_error "NotificationQueueService غير معاد تصديره"
      return 1
    fi

    if grep -q "export.*Scheduler" "src/modules/notifications/service/index.ts"; then
      print_success "Schedulers معادة تصديرها"
    else
      print_error "Schedulers غير معادة تصديرها"
      return 1
    fi
  else
    print_error "service/index.ts غير موجود"
    return 1
  fi
}

test_module_index_updated() {
  print_header "9. اختبار تحديث Module Index"

  if grep -q "export \* from './service'" "src/modules/notifications/index.ts"; then
    print_success "Service exports مضافة إلى module index"
  else
    print_error "Service exports غير مضافة إلى module index"
    return 1
  fi
}

test_typescript_compilation() {
  print_header "10. اختبار TypeScript Compilation"

  print_test "ترجمة TypeScript"

  if npm run build > /dev/null 2>&1; then
    print_success "ترجمة TypeScript نجحت بدون أخطاء"
  else
    print_error "فشلت ترجمة TypeScript"
    echo -e "\n${BLUE}نتيجة التجميع:${NC}"
    npm run build 2>&1 | tail -15
    return 1
  fi
}

test_line_counts() {
  print_header "11. اختبار أسطر الكود (Code Statistics)"

  print_test "Phase 2 Service Files Statistics"

  # NotificationService
  local ns_lines=$(wc -l < "src/modules/notifications/service/NotificationService.ts")
  echo -e "  NotificationService.ts: ${BLUE}$ns_lines${NC} سطر"

  # NotificationQueueService
  local nqs_lines=$(wc -l < "src/modules/notifications/service/NotificationQueueService.ts")
  echo -e "  NotificationQueueService.ts: ${BLUE}$nqs_lines${NC} سطر"

  # NotificationRetryScheduler
  local nrs_lines=$(wc -l < "src/modules/notifications/service/NotificationRetryScheduler.ts")
  echo -e "  NotificationRetryScheduler.ts: ${BLUE}$nrs_lines${NC} سطر"

  # NotificationCleanupScheduler
  local ncs_lines=$(wc -l < "src/modules/notifications/service/NotificationCleanupScheduler.ts")
  echo -e "  NotificationCleanupScheduler.ts: ${BLUE}$ncs_lines${NC} سطر"

  local total=$((ns_lines + nqs_lines + nrs_lines + ncs_lines))
  local service_index=$(wc -l < "src/modules/notifications/service/index.ts")

  echo -e "\n  ${GREEN}إجمالي Phase 2:${NC} ${BLUE}$total${NC} سطر"

  if [ $total -gt 800 ]; then
    print_success "عدد الأسطر مناسب (> 800 سطر)"
  else
    print_error "عدد الأسطر قليل (يجب > 800 سطر)"
    return 1
  fi
}

test_comments_and_documentation() {
  print_header "12. اختبار التوثيق والتعليقات"

  print_test "التوثيق في الملفات"

  if grep -q "/**" "src/modules/notifications/service/NotificationService.ts"; then
    print_success "توثيق JSDoc موجود في NotificationService"
  else
    print_error "توثيق JSDoc غير موجود"
    return 1
  fi

  if grep -q "الصيغة:" "src/modules/notifications/service/NotificationQueueService.ts"; then
    print_success "شرح الصيغة الرياضية موجود"
  else
    print_error "شرح الصيغة الرياضية غير موجود"
    return 1
  fi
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
    echo -e "\n${GREEN}✓ كل الاختبارات نجحت! Phase 2 اكتملت بنجاح! 🎉${NC}\n"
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
echo -e "${BLUE}║   Notifications Module - Phase 2 Test Suite               ║${NC}"
echo -e "${BLUE}║   اختبار شامل لطبقة الخدمات                                 ║${NC}"
echo -e "${BLUE}╚═════════════════════════════════════════════════════════════╝${NC}"

check_server
test_service_files
test_service_methods
test_scheduler_classes
test_exponential_backoff
test_dependency_injection
test_error_handling
test_service_exports
test_module_index_updated
test_typescript_compilation
test_line_counts
test_comments_and_documentation

print_summary
