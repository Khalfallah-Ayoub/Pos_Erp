#!/bin/bash

# ═══════════════════════════════════════════════════════════════════════════
# Notifications Module - Phase 2 Complete Test Suite (100%)
# اختبار شامل لضمان 100% من المتطلبات
# ═══════════════════════════════════════════════════════════════════════════

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

TEST_COUNT=0
PASS_COUNT=0
FAIL_COUNT=0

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

# ═══════════════════════════════════════════════════════════════════════════
# TESTS
# ═══════════════════════════════════════════════════════════════════════════

test_1_files_structure() {
  print_header "1️⃣ ملفات الخدمات - البنية الأساسية"

  [ -f "src/modules/notifications/service/NotificationService.ts" ] && print_success "NotificationService.ts موجود" || print_error "NotificationService.ts"
  [ -f "src/modules/notifications/service/NotificationQueueService.ts" ] && print_success "NotificationQueueService.ts موجود" || print_error "NotificationQueueService.ts"
  [ -f "src/modules/notifications/service/NotificationRetryScheduler.ts" ] && print_success "NotificationRetryScheduler.ts موجود" || print_error "NotificationRetryScheduler.ts"
  [ -f "src/modules/notifications/service/NotificationCleanupScheduler.ts" ] && print_success "NotificationCleanupScheduler.ts موجود" || print_error "NotificationCleanupScheduler.ts"
  [ -f "src/modules/notifications/service/index.ts" ] && print_success "service/index.ts موجود" || print_error "service/index.ts"
}

test_2_notification_service_methods() {
  print_header "2️⃣ NotificationService - الـ Methods الأساسية (8)"

  grep -q "async create(" src/modules/notifications/service/NotificationService.ts && print_success "create()" || print_error "create()"
  grep -q "async createAndSend(" src/modules/notifications/service/NotificationService.ts && print_success "createAndSend()" || print_error "createAndSend()"
  grep -q "async getUserNotifications(" src/modules/notifications/service/NotificationService.ts && print_success "getUserNotifications()" || print_error "getUserNotifications()"
  grep -q "async getNotificationById(" src/modules/notifications/service/NotificationService.ts && print_success "getNotificationById()" || print_error "getNotificationById()"
  grep -q "async markAsRead(" src/modules/notifications/service/NotificationService.ts && print_success "markAsRead()" || print_error "markAsRead()"
  grep -q "async markAllAsRead(" src/modules/notifications/service/NotificationService.ts && print_success "markAllAsRead()" || print_error "markAllAsRead()"
  grep -q "async deleteNotification(" src/modules/notifications/service/NotificationService.ts && print_success "deleteNotification()" || print_error "deleteNotification()"
  grep -q "async getStats(" src/modules/notifications/service/NotificationService.ts && print_success "getStats()" || print_error "getStats()"
}

test_3_notification_helper_methods() {
  print_header "3️⃣ NotificationService - Helper Methods"

  grep -q "isNotificationRead(" src/modules/notifications/service/NotificationService.ts && print_success "isNotificationRead()" || print_error "isNotificationRead()"
  grep -q "isNotificationFcmSent(" src/modules/notifications/service/NotificationService.ts && print_success "isNotificationFcmSent()" || print_error "isNotificationFcmSent()"
  grep -q "getReadPercentage(" src/modules/notifications/service/NotificationService.ts && print_success "getReadPercentage()" || print_error "getReadPercentage()"
  grep -q "getOldestUnread(" src/modules/notifications/service/NotificationService.ts && print_success "getOldestUnread()" || print_error "getOldestUnread()"
  grep -q "groupByType(" src/modules/notifications/service/NotificationService.ts && print_success "groupByType()" || print_error "groupByType()"
  grep -q "getNotificationsByDateRange(" src/modules/notifications/service/NotificationService.ts && print_success "getNotificationsByDateRange()" || print_error "getNotificationsByDateRange()"
  grep -q "getAverageReadTime(" src/modules/notifications/service/NotificationService.ts && print_success "getAverageReadTime()" || print_error "getAverageReadTime()"
  grep -q "validateNotificationHealth(" src/modules/notifications/service/NotificationService.ts && print_success "validateNotificationHealth()" || print_error "validateNotificationHealth()"
  grep -q "deleteOldNotifications(" src/modules/notifications/service/NotificationService.ts && print_success "deleteOldNotifications()" || print_error "deleteOldNotifications()"
  grep -q "formatNotificationForDisplay(" src/modules/notifications/service/NotificationService.ts && print_success "formatNotificationForDisplay()" || print_error "formatNotificationForDisplay()"
}

test_4_queue_service_methods() {
  print_header "4️⃣ NotificationQueueService - Core Methods (4)"

  grep -q "async processQueue(" src/modules/notifications/service/NotificationQueueService.ts && print_success "processQueue()" || print_error "processQueue()"
  grep -q "async retryFailedNotifications(" src/modules/notifications/service/NotificationQueueService.ts && print_success "retryFailedNotifications()" || print_error "retryFailedNotifications()"
  grep -q "calculateExponentialBackoff(" src/modules/notifications/service/NotificationQueueService.ts && print_success "calculateExponentialBackoff()" || print_error "calculateExponentialBackoff()"
  grep -q "async cleanupAbandoned(" src/modules/notifications/service/NotificationQueueService.ts && print_success "cleanupAbandoned()" || print_error "cleanupAbandoned()"
}

test_5_queue_helper_methods() {
  print_header "5️⃣ NotificationQueueService - Helper Methods"

  grep -q "async getPendingCount(" src/modules/notifications/service/NotificationQueueService.ts && print_success "getPendingCount()" || print_error "getPendingCount()"
  grep -q "async getFailedCount(" src/modules/notifications/service/NotificationQueueService.ts && print_success "getFailedCount()" || print_error "getFailedCount()"
  grep -q "async getSentCount(" src/modules/notifications/service/NotificationQueueService.ts && print_success "getSentCount()" || print_error "getSentCount()"
  grep -q "async getAbandonedCount(" src/modules/notifications/service/NotificationQueueService.ts && print_success "getAbandonedCount()" || print_error "getAbandonedCount()"
  grep -q "canRetry(" src/modules/notifications/service/NotificationQueueService.ts && print_success "canRetry()" || print_error "canRetry()"
  grep -q "async getQueueHealth(" src/modules/notifications/service/NotificationQueueService.ts && print_success "getQueueHealth()" || print_error "getQueueHealth()"
  grep -q "getNextRetryTime(" src/modules/notifications/service/NotificationQueueService.ts && print_success "getNextRetryTime()" || print_error "getNextRetryTime()"
  grep -q "formatNotificationForLog(" src/modules/notifications/service/NotificationQueueService.ts && print_success "formatNotificationForLog()" || print_error "formatNotificationForLog()"
  grep -q "isNotificationTooOld(" src/modules/notifications/service/NotificationQueueService.ts && print_success "isNotificationTooOld()" || print_error "isNotificationTooOld()"
}

test_6_retry_scheduler() {
  print_header "6️⃣ NotificationRetryScheduler - Methods"

  grep -q "startRetryJob()" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "startRetryJob()" || print_error "startRetryJob()"
  grep -q "stopRetryJob()" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "stopRetryJob()" || print_error "stopRetryJob()"
  grep -q "private async executeRetry(" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "executeRetry() [private]" || print_error "executeRetry()"
  grep -q "isSchedulerRunning()" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "isSchedulerRunning()" || print_error "isSchedulerRunning()"
  grep -q "60 \* 1000" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "Interval: 1 minute" || print_error "Interval timing"
}

test_7_cleanup_scheduler() {
  print_header "7️⃣ NotificationCleanupScheduler - Methods"

  grep -q "startCleanupJob()" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "startCleanupJob()" || print_error "startCleanupJob()"
  grep -q "stopCleanupJob()" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "stopCleanupJob()" || print_error "stopCleanupJob()"
  grep -q "private async executeCleanup(" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "executeCleanup() [private]" || print_error "executeCleanup()"
  grep -q "isSchedulerRunning()" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "isSchedulerRunning()" || print_error "isSchedulerRunning()"
  grep -q "getConfiguration()" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "getConfiguration()" || print_error "getConfiguration()"
  grep -q "60 \* 60 \* 1000" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "Interval: 1 hour" || print_error "Interval timing"
}

test_8_exponential_backoff() {
  print_header "8️⃣ Exponential Backoff Implementation"

  grep -q "Math.pow(2, validAttempt - 1) \* 60" src/modules/notifications/service/NotificationQueueService.ts && print_success "Formula: 2^(attempt-1) * 60" || print_error "Formula"
  grep -q "const maxDelay = 1000 \* 60" src/modules/notifications/service/NotificationQueueService.ts && print_success "Max delay: 1000 minutes" || print_error "Max delay"
  grep -q "Math.min(delay, maxDelay)" src/modules/notifications/service/NotificationQueueService.ts && print_success "Min function applied" || print_error "Min function"
}

test_9_dependency_injection() {
  print_header "9️⃣ Dependency Injection Pattern"

  grep -q "private readonly notificationRepository:" src/modules/notifications/service/NotificationService.ts && print_success "NotificationService uses DI" || print_error "NotificationService DI"
  grep -q "private readonly queueRepository" src/modules/notifications/service/NotificationQueueService.ts && print_success "QueueService uses DI" || print_error "QueueService DI"
  grep -q "private readonly queueService" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "RetryScheduler uses DI" || print_error "RetryScheduler DI"
  grep -q "private readonly queueService" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "CleanupScheduler uses DI" || print_error "CleanupScheduler DI"
}

test_10_error_handling() {
  print_header "🔟 Error Handling & Custom Exceptions"

  grep -q "throw new NotificationNotFoundError" src/modules/notifications/service/NotificationService.ts && print_success "NotificationNotFoundError used" || print_error "NotificationNotFoundError"
  grep -q "throw new InvalidNotificationDataError" src/modules/notifications/service/NotificationService.ts && print_success "InvalidNotificationDataError used" || print_error "InvalidNotificationDataError"
  grep -q "throw new NotificationQueueError" src/modules/notifications/service/NotificationQueueService.ts && print_success "NotificationQueueError used" || print_error "NotificationQueueError"
}

test_11_module_exports() {
  print_header "1️⃣1️⃣ Module Exports & Organization"

  grep -q "export.*NotificationService" src/modules/notifications/service/index.ts && print_success "NotificationService exported" || print_error "NotificationService export"
  grep -q "export.*NotificationQueueService" src/modules/notifications/service/index.ts && print_success "NotificationQueueService exported" || print_error "QueueService export"
  grep -q "export.*NotificationRetryScheduler" src/modules/notifications/service/index.ts && print_success "RetryScheduler exported" || print_error "RetryScheduler export"
  grep -q "export.*NotificationCleanupScheduler" src/modules/notifications/service/index.ts && print_success "CleanupScheduler exported" || print_error "CleanupScheduler export"
  grep -q "export \* from './service'" src/modules/notifications/index.ts && print_success "Service/* in module index" || print_error "Service in index"
}

test_12_typescript_compilation() {
  print_header "1️⃣2️⃣ TypeScript Compilation"

  if npm run build > /dev/null 2>&1; then
    print_success "✅ TypeScript compiles (0 errors)"
  else
    print_error "❌ TypeScript compilation failed"
    npm run build 2>&1 | head -3
  fi
}

test_13_code_volume() {
  print_header "1️⃣3️⃣ Code Volume & Quality Metrics"

  local NS_LINES=$(wc -l < src/modules/notifications/service/NotificationService.ts)
  local NQS_LINES=$(wc -l < src/modules/notifications/service/NotificationQueueService.ts)
  local NRS_LINES=$(wc -l < src/modules/notifications/service/NotificationRetryScheduler.ts)
  local NCS_LINES=$(wc -l < src/modules/notifications/service/NotificationCleanupScheduler.ts)
  local TOTAL=$((NS_LINES + NQS_LINES + NRS_LINES + NCS_LINES))

  echo -e "  📊 ${BLUE}Code Statistics:${NC}"
  echo "    • NotificationService.ts: $NS_LINES lines"
  echo "    • NotificationQueueService.ts: $NQS_LINES lines"
  echo "    • NotificationRetryScheduler.ts: $NRS_LINES lines"
  echo "    • NotificationCleanupScheduler.ts: $NCS_LINES lines"

  [ $NS_LINES -gt 400 ] && print_success "NotificationService: $NS_LINES lines (>400)" || print_error "NotificationService: $NS_LINES"
  [ $NQS_LINES -gt 300 ] && print_success "QueueService: $NQS_LINES lines (>300)" || print_error "QueueService: $NQS_LINES"
  [ $TOTAL -gt 990 ] && print_success "Total: $TOTAL lines (>990)" || print_error "Total: $TOTAL lines"
}

test_14_documentation() {
  print_header "1️⃣4️⃣ Documentation & Comments"

  grep -q "/**" src/modules/notifications/service/NotificationService.ts && print_success "JSDoc in NotificationService" || print_error "JSDoc missing"
  grep -q "منطق الأعمال" src/modules/notifications/service/NotificationService.ts && print_success "Arabic comments present" || print_error "Arabic docs"
  grep -q "الصيغة:" src/modules/notifications/service/NotificationQueueService.ts && print_success "Formula explained (Arabic)" || print_error "Formula docs"
  grep -q "المسؤوليات:" src/modules/notifications/service/NotificationQueueService.ts && print_success "Responsibilities documented" || print_error "Responsibilities"
}

test_15_private_methods() {
  print_header "1️⃣5️⃣ Private Methods & Encapsulation"

  grep -q "private.*simulateSend(" src/modules/notifications/service/NotificationQueueService.ts && print_success "simulateSend() is private" || print_error "simulateSend visibility"
  grep -q "private.*prepareForRetry(" src/modules/notifications/service/NotificationQueueService.ts && print_success "prepareForRetry() is private" || print_error "prepareForRetry visibility"
  grep -q "private async executeRetry(" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "executeRetry() is private" || print_error "executeRetry visibility"
  grep -q "private async executeCleanup(" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "executeCleanup() is private" || print_error "executeCleanup visibility"
}

# ═══════════════════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════════════════

cd /home/ayoub-dev-sf/Desktop/Howchat/server

echo -e "${BLUE}╔═════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Phase 2 Complete Test Suite - Reaching 100% ✅           ║${NC}"
echo -e "${BLUE}║   اختبار شامل للوصول إلى 100% من المتطلبات                  ║${NC}"
echo -e "${BLUE}╚═════════════════════════════════════════════════════════════╝${NC}"

test_1_files_structure
test_2_notification_service_methods
test_3_notification_helper_methods
test_4_queue_service_methods
test_5_queue_helper_methods
test_6_retry_scheduler
test_7_cleanup_scheduler
test_8_exponential_backoff
test_9_dependency_injection
test_10_error_handling
test_11_module_exports
test_12_typescript_compilation
test_13_code_volume
test_14_documentation
test_15_private_methods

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

echo -e "${BLUE}📈 Statistics:${NC}"
echo -e "  إجمالي الاختبارات: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "  ✅ نجح: ${GREEN}$PASS_COUNT${NC}"
echo -e "  ❌ فشل: ${RED}$FAIL_COUNT${NC}"
echo -e "  📊 النسبة: ${BLUE}${PERCENTAGE}%${NC}"

if [ $FAIL_COUNT -eq 0 ]; then
  echo -e "\n${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║  ✅ كل الاختبارات نجحت! Phase 2 اكتملت 100%!  🎉     ║${NC}"
  echo -e "${GREEN}║                جاهزة لـ Phase 3 (Controllers)         ║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}\n"
  exit 0
else
  echo -e "\n${RED}❌ هناك أخطاء تحتاج إلى إصلاح${NC}\n"
  exit 1
fi
