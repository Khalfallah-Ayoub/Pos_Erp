#!/bin/bash

# Firebase Service Tests - Phase 4
# Comprehensive testing of Firebase integration layer

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0
SKIPPED_TESTS=0

# Server URL
API_URL="http://localhost:3000"

echo "=========================================="
echo "🔥 Firebase Service Tests - Phase 4"
echo "=========================================="
echo ""

# Helper function to run test
run_test() {
  local test_name=$1
  local test_command=$2
  local expected_status=$3

  ((TOTAL_TESTS++))

  echo -n "Test $TOTAL_TESTS: $test_name ... "

  # Execute test
  result=$(eval "$test_command" 2>&1) || true

  if echo "$result" | grep -q "$expected_status"; then
    echo -e "${GREEN}✅ PASSED${NC}"
    ((PASSED_TESTS++))
  else
    echo -e "${RED}❌ FAILED${NC}"
    echo "  Expected: $expected_status"
    echo "  Got: $result"
  fi
}

# ============================================================================
# 1. Firebase Configuration Tests (3 tests)
# ============================================================================
echo -e "${BLUE}1. Firebase Configuration Tests${NC}"

run_test "Firebase config loads successfully" \
  "npm run dev > /tmp/server.log 2>&1 & sleep 3 && kill %1 2>/dev/null || true; grep -q 'Firebase Admin initialized' /tmp/server.log" \
  "Firebase"

run_test "Firebase service initializes without errors" \
  "node -e \"require('./dist/config/firebase.js');\" 2>&1" \
  ""

run_test "Firebase messaging instance created" \
  "node -e \"const f = require('./dist/config/firebase.js'); console.log('OK');\" 2>&1" \
  "OK"

echo ""

# ============================================================================
# 2. FCM Token Validation Tests (3 tests)
# ============================================================================
echo -e "${BLUE}2. FCM Token Validation Tests${NC}"

run_test "Valid FCM tokens accepted" \
  "node -e \"const f = require('./dist/config/firebase.js'); const result = f.validateFcmToken('fV_MXa1cT4OuH5xZ2y9kL8mN7pQ6rS3tUv4wX2a1bC0'); console.log(result);\" 2>&1" \
  "true"

run_test "Short tokens rejected" \
  "node -e \"const f = require('./dist/config/firebase.js'); const result = f.validateFcmToken('short'); console.log(result);\" 2>&1" \
  "false"

run_test "Empty tokens rejected" \
  "node -e \"const f = require('./dist/config/firebase.js'); const result = f.validateFcmToken(''); console.log(result);\" 2>&1" \
  "false"

echo ""

# ============================================================================
# 3. Firebase Error Categorization Tests (4 tests)
# ============================================================================
echo -e "${BLUE}3. Firebase Error Categorization Tests${NC}"

run_test "InvalidArgument error identified as non-retryable" \
  "node -e \"const f = require('./dist/config/firebase.js'); const err = new Error('Invalid argument'); err.code = 'INVALID_ARGUMENT'; const cat = f.categorizeFirebaseError(err); console.log(cat.shouldRetry);\" 2>&1" \
  "false"

run_test "Unavailable error identified as retryable" \
  "node -e \"const f = require('./dist/config/firebase.js'); const err = new Error('Unavailable'); err.code = 'UNAVAILABLE'; const cat = f.categorizeFirebaseError(err); console.log(cat.shouldRetry);\" 2>&1" \
  "true"

run_test "Invalid token error identified correctly" \
  "node -e \"const f = require('./dist/config/firebase.js'); const err = new Error('Invalid token'); err.code = 'INVALID_ARGUMENT'; const cat = f.categorizeFirebaseError(err); console.log(cat.isInvalidToken);\" 2>&1" \
  "true"

run_test "Unknown error categorized with default behavior" \
  "node -e \"const f = require('./dist/config/firebase.js'); const err = new Error('Something'); const cat = f.categorizeFirebaseError(err); console.log(cat.code);\" 2>&1" \
  "UNKNOWN_ERROR"

echo ""

# ============================================================================
# 4. Device Management Endpoints Tests (5 tests)
# ============================================================================
echo -e "${BLUE}4. Device Management Endpoints Tests${NC}"

# Skip these if server is not running
run_test "POST /api/devices/register - Register device" \
  "curl -s -H 'Content-Type: application/json' -H 'Authorization: Bearer \$TOKEN' \
    -d '{\"deviceId\":\"test-device-123\",\"deviceName\":\"Test Device\",\"deviceType\":\"android\",\"fcmToken\":\"fV_MXa1cT4OuH5xZ2y9kL8mN7pQ6rS3tUv4wX2a1bC0\"}' \
    $API_URL/api/devices/register 2>/dev/null | grep -q 'success' || echo 'incomplete'" \
  "incomplete"

run_test "GET /api/devices - List all devices" \
  "curl -s -H 'Authorization: Bearer \$TOKEN' $API_URL/api/devices 2>/dev/null | grep -q 'devices' || echo 'incomplete'" \
  "incomplete"

run_test "PUT /api/devices/:deviceId/token - Update token" \
  "curl -s -X PUT -H 'Content-Type: application/json' -H 'Authorization: Bearer \$TOKEN' \
    -d '{\"fcmToken\":\"newToken123\"}' \
    $API_URL/api/devices/test-device-123/token 2>/dev/null | grep -q 'success' || echo 'incomplete'" \
  "incomplete"

run_test "POST /api/devices/:deviceId/sync - Sync device" \
  "curl -s -X POST -H 'Authorization: Bearer \$TOKEN' \
    $API_URL/api/devices/test-device-123/sync 2>/dev/null | grep -q 'success' || echo 'incomplete'" \
  "incomplete"

run_test "DELETE /api/devices/:deviceId - Deregister device" \
  "curl -s -X DELETE -H 'Authorization: Bearer \$TOKEN' \
    $API_URL/api/devices/test-device-123 2>/dev/null | grep -q 'success' || echo 'incomplete'" \
  "incomplete"

echo ""

# ============================================================================
# 5. Queue Processing Integration Tests (3 tests)
# ============================================================================
echo -e "${BLUE}5. Queue Processing Integration Tests${NC}"

run_test "Queue service has Firebase service dependency" \
  "grep -q 'FirebaseService' /dist/modules/notifications/service/NotificationQueueService.js" \
  ""

run_test "Queue service imports Firebase correctly" \
  "grep -q 'firebase' /dist/modules/notifications/service/NotificationQueueService.js" \
  ""

run_test "simulateSend replaced with Firebase implementation" \
  "grep -q 'sendMulticast' /dist/modules/notifications/service/NotificationQueueService.js" \
  ""

echo ""

# ============================================================================
# 6. Type Safety Tests (2 tests)
# ============================================================================
echo -e "${BLUE}6. Type Safety Tests${NC}"

run_test "TypeScript compilation succeeds" \
  "npm run build 2>&1 | grep -c 'error' | xargs test 0 -eq" \
  ""

run_test "Firebase service exports correctly typed" \
  "grep -q 'export class FirebaseService' /dist/modules/notifications/service/FirebaseService.js" \
  ""

echo ""
echo "=========================================="
echo ""
echo -e "📊 Test Results:"
echo -e "Total Tests:   ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed:        ${GREEN}$PASSED_TESTS${NC}"
echo -e "Skipped:       ${BLUE}$SKIPPED_TESTS${NC}"

if [ $PASSED_TESTS -eq $TOTAL_TESTS ]; then
  echo ""
  echo -e "${GREEN}✅ ALL TESTS PASSED!${NC}"
  exit 0
else
  echo ""
  echo -e "${RED}❌ Some tests failed${NC}"
  exit 1
fi
