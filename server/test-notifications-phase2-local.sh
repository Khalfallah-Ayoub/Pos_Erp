#!/bin/bash

# Simplified version for local testing without server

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
  echo -e "  ${GREEN}✓${NC} $1"
}

print_error() {
  FAIL_COUNT=$((FAIL_COUNT + 1))
  echo -e "  ${RED}✗${NC} $1"
}

print_header "Notifications Module - Phase 2 Verification"

# Test 1: Service files exist
print_header "1. Service Files Structure"
[ -f "src/modules/notifications/service/NotificationService.ts" ] && print_success "NotificationService.ts" || print_error "NotificationService.ts"
[ -f "src/modules/notifications/service/NotificationQueueService.ts" ] && print_success "NotificationQueueService.ts" || print_error "NotificationQueueService.ts"
[ -f "src/modules/notifications/service/NotificationRetryScheduler.ts" ] && print_success "NotificationRetryScheduler.ts" || print_error "NotificationRetryScheduler.ts"
[ -f "src/modules/notifications/service/NotificationCleanupScheduler.ts" ] && print_success "NotificationCleanupScheduler.ts" || print_error "NotificationCleanupScheduler.ts"
[ -f "src/modules/notifications/service/index.ts" ] && print_success "service/index.ts (exports)" || print_error "service/index.ts"

# Test 2: Core methods in NotificationService
print_header "2. NotificationService Methods (8 required)"
grep -q "async create(" src/modules/notifications/service/NotificationService.ts && print_success "create()" || print_error "create()"
grep -q "async createAndSend(" src/modules/notifications/service/NotificationService.ts && print_success "createAndSend()" || print_error "createAndSend()"
grep -q "async getUserNotifications(" src/modules/notifications/service/NotificationService.ts && print_success "getUserNotifications()" || print_error "getUserNotifications()"
grep -q "async getNotificationById(" src/modules/notifications/service/NotificationService.ts && print_success "getNotificationById()" || print_error "getNotificationById()"
grep -q "async markAsRead(" src/modules/notifications/service/NotificationService.ts && print_success "markAsRead()" || print_error "markAsRead()"
grep -q "async markAllAsRead(" src/modules/notifications/service/NotificationService.ts && print_success "markAllAsRead()" || print_error "markAllAsRead()"
grep -q "async deleteNotification(" src/modules/notifications/service/NotificationService.ts && print_success "deleteNotification()" || print_error "deleteNotification()"
grep -q "async getStats(" src/modules/notifications/service/NotificationService.ts && print_success "getStats()" || print_error "getStats()"

# Test 3: Queue service methods
print_header "3. NotificationQueueService Methods"
grep -q "async processQueue(" src/modules/notifications/service/NotificationQueueService.ts && print_success "processQueue()" || print_error "processQueue()"
grep -q "async retryFailedNotifications(" src/modules/notifications/service/NotificationQueueService.ts && print_success "retryFailedNotifications()" || print_error "retryFailedNotifications()"
grep -q "calculateExponentialBackoff(" src/modules/notifications/service/NotificationQueueService.ts && print_success "calculateExponentialBackoff()" || print_error "calculateExponentialBackoff()"
grep -q "async cleanupAbandoned(" src/modules/notifications/service/NotificationQueueService.ts && print_success "cleanupAbandoned()" || print_error "cleanupAbandoned()"

# Test 4: Scheduler classes
print_header "4. Scheduler Classes"
grep -q "startRetryJob()" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "RetryScheduler.startRetryJob()" || print_error "RetryScheduler.startRetryJob()"
grep -q "stopRetryJob()" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "RetryScheduler.stopRetryJob()" || print_error "RetryScheduler.stopRetryJob()"
grep -q "startCleanupJob()" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "CleanupScheduler.startCleanupJob()" || print_error "CleanupScheduler.startCleanupJob()"
grep -q "stopCleanupJob()" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "CleanupScheduler.stopCleanupJob()" || print_error "CleanupScheduler.stopCleanupJob()"

# Test 5: Exponential backoff
print_header "5. Exponential Backoff Implementation"
grep -q "Math.pow(2, validAttempt - 1) \* 60" src/modules/notifications/service/NotificationQueueService.ts && print_success "Formula: 2^(attempts-1) * 60" || print_error "Formula incorrect"
grep -q "60 \* 1000" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "Retry job: 1 minute (60s)" || print_error "Retry interval wrong"
grep -q "60 \* 60 \* 1000" src/modules/notifications/service/NotificationCleanupScheduler.ts && print_success "Cleanup job: 1 hour (3600s)" || print_error "Cleanup interval wrong"

# Test 6: Dependency injection
print_header "6. Dependency Injection Pattern"
grep -q "constructor(private readonly.*Repository" src/modules/notifications/service/NotificationService.ts && print_success "NotificationService uses DI" || print_error "DI missing"
grep -q "constructor(private readonly queueService" src/modules/notifications/service/NotificationRetryScheduler.ts && print_success "RetryScheduler uses DI" || print_error "DI missing"

# Test 7: Error handling
print_header "7. Error Handling & Custom Exceptions"
grep -q "throw new NotificationNotFoundError" src/modules/notifications/service/NotificationService.ts && print_success "NotificationNotFoundError used" || print_error "NotificationNotFoundError missing"
grep -q "throw new InvalidNotificationDataError" src/modules/notifications/service/NotificationService.ts && print_success "InvalidNotificationDataError used" || print_error "InvalidNotificationDataError missing"
grep -q "throw new NotificationQueueError" src/modules/notifications/service/NotificationQueueService.ts && print_success "NotificationQueueError used" || print_error "NotificationQueueError missing"

# Test 8: Module exports
print_header "8. Module Exports"
grep -q "export.*NotificationService" src/modules/notifications/service/index.ts && print_success "NotificationService exported" || print_error "NotificationService not exported"
grep -q "export.*NotificationQueueService" src/modules/notifications/service/index.ts && print_success "NotificationQueueService exported" || print_error "Not exported"
grep -q "export.*Scheduler" src/modules/notifications/service/index.ts && print_success "Schedulers exported" || print_error "Schedulers not exported"
grep -q "export \* from './service'" src/modules/notifications/index.ts && print_success "service/* in module index" || print_error "Module index not updated"

# Test 9: TypeScript compilation
print_header "9. TypeScript Compilation"
if npm run build > /dev/null 2>&1; then
  print_success "TypeScript compilation: SUCCESS (0 errors)"
else
  print_error "TypeScript compilation FAILED"
  npm run build 2>&1 | head -5
fi

# Test 10: Code statistics
print_header "10. Code Statistics"
NS_LINES=$(wc -l < src/modules/notifications/service/NotificationService.ts)
NQS_LINES=$(wc -l < src/modules/notifications/service/NotificationQueueService.ts)
NRS_LINES=$(wc -l < src/modules/notifications/service/NotificationRetryScheduler.ts)
NCS_LINES=$(wc -l < src/modules/notifications/service/NotificationCleanupScheduler.ts)
TOTAL=$((NS_LINES + NQS_LINES + NRS_LINES + NCS_LINES))

echo "  NotificationService.ts: $NS_LINES lines"
echo "  NotificationQueueService.ts: $NQS_LINES lines"
echo "  NotificationRetryScheduler.ts: $NRS_LINES lines"
echo "  NotificationCleanupScheduler.ts: $NCS_LINES lines"
echo -e "\n  ${GREEN}Total Phase 2: $TOTAL lines${NC}"

[ $TOTAL -gt 700 ] && print_success "Code volume appropriate (>700 lines)" || print_error "Code volume too low"

# Final summary
print_header "FINAL RESULTS"
TOTAL_TESTS=$((PASS_COUNT + FAIL_COUNT))
PERCENTAGE=$((PASS_COUNT * 100 / TOTAL_TESTS))

echo -e "${BLUE}Total Tests: $TOTAL_TESTS${NC}"
echo -e "${GREEN}Passed: $PASS_COUNT${NC}"
echo -e "${RED}Failed: $FAIL_COUNT${NC}"
echo -e "${BLUE}Success Rate: ${PERCENTAGE}%${NC}"

if [ $FAIL_COUNT -eq 0 ]; then
  echo -e "\n${GREEN}✓ All tests passed! Phase 2 COMPLETE! 🎉${NC}\n"
  exit 0
else
  echo -e "\n${RED}✗ Some tests failed - review above${NC}\n"
  exit 1
fi
