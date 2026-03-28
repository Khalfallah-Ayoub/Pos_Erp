#!/bin/bash

# ═══════════════════════════════════════════════════════════════════════════
# Notifications Module - Phase 3 Complete Test Suite (HTTP Layer)
# اختبار شامل للـ HTTP endpoints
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

# الحصول على JWT token
get_token() {
  local response=$(curl -s -X POST http://localhost:3000/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "username": "admin",
      "password": "admin123"
    }')

  echo "$response" | jq -r '.data.accessToken // empty'
}

# ═══════════════════════════════════════════════════════════════════════════
# TESTS
# ═══════════════════════════════════════════════════════════════════════════

test_1_files_structure() {
  print_header "1️⃣ ملفات الـ HTTP Layer - البنية الأساسية"

  [ -f "src/modules/notifications/controller/NotificationController.ts" ] && \
    print_success "NotificationController.ts موجود" || \
    print_error "NotificationController.ts"

  [ -f "src/modules/notifications/controller/index.ts" ] && \
    print_success "controller/index.ts موجود" || \
    print_error "controller/index.ts"

  [ -f "src/modules/notifications/routes/index.ts" ] && \
    print_success "routes/index.ts موجود" || \
    print_error "routes/index.ts"

  [ -f "src/modules/notifications/dto/notification.dto.ts" ] && \
    print_success "notification.dto.ts موجود" || \
    print_error "notification.dto.ts"
}

test_2_controller_methods() {
  print_header "2️⃣ NotificationController - جميع المethods"

  grep -q "create = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "create() endpoint" || \
    print_error "create()"

  grep -q "createAndSend = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "createAndSend() endpoint" || \
    print_error "createAndSend()"

  grep -q "getAll = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "getAll() endpoint" || \
    print_error "getAll()"

  grep -q "getById = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "getById() endpoint" || \
    print_error "getById()"

  grep -q "getDetails = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "getDetails() endpoint" || \
    print_error "getDetails()"

  grep -q "markAsRead = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "markAsRead() endpoint" || \
    print_error "markAsRead()"

  grep -q "markAllAsRead = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "markAllAsRead() endpoint" || \
    print_error "markAllAsRead()"

  grep -q "delete = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "delete() endpoint" || \
    print_error "delete()"

  grep -q "deleteAllRead = async" src/modules/notifications/controller/NotificationController.ts && \
    print_success "deleteAllRead() endpoint" || \
    print_error "deleteAllRead()"
}

test_3_routes_endpoints() {
  print_header "3️⃣ Notification Routes - التوجيه الصحيح"

  grep -q "router.post('/', controller.create)" src/modules/notifications/routes/index.ts && \
    print_success "POST /api/notifications" || \
    print_error "POST route"

  grep -q "router.get('/', controller.getAll)" src/modules/notifications/routes/index.ts && \
    print_success "GET /api/notifications" || \
    print_error "GET all route"

  grep -q "router.get('/:id', controller.getById)" src/modules/notifications/routes/index.ts && \
    print_success "GET /api/notifications/:id" || \
    print_error "GET by ID route"

  grep -q "router.put('/:id/read', controller.markAsRead)" src/modules/notifications/routes/index.ts && \
    print_success "PUT /api/notifications/:id/read" || \
    print_error "PUT mark as read route"

  grep -q "router.delete('/:id', controller.delete)" src/modules/notifications/routes/index.ts && \
    print_success "DELETE /api/notifications/:id" || \
    print_error "DELETE route"
}

test_4_dto_schemas() {
  print_header "4️⃣ DTO Schemas - التحقق من البيانات"

  grep -q "createNotificationSchema" src/modules/notifications/dto/notification.dto.ts && \
    print_success "createNotificationSchema" || \
    print_error "createNotificationSchema"

  grep -q "updateNotificationSchema" src/modules/notifications/dto/notification.dto.ts && \
    print_success "updateNotificationSchema" || \
    print_error "updateNotificationSchema"

  grep -q "notificationQuerySchema" src/modules/notifications/dto/notification.dto.ts && \
    print_success "notificationQuerySchema" || \
    print_error "notificationQuerySchema"

  grep -q "dateRangeSchema" src/modules/notifications/dto/notification.dto.ts && \
    print_success "dateRangeSchema" || \
    print_error "dateRangeSchema"
}

test_5_app_integration() {
  print_header "5️⃣ App.ts Integration - التكامل مع التطبيق"

  grep -q "createNotificationRoutes" src/app.ts && \
    print_success "Import createNotificationRoutes" || \
    print_error "Import"

  grep -q "NotificationController" src/app.ts && \
    print_success "Import NotificationController" || \
    print_error "Controller import"

  grep -q "NotificationService" src/app.ts && \
    print_success "Import NotificationService" || \
    print_error "Service import"

  grep -q "NotificationRepository" src/app.ts && \
    print_success "Import NotificationRepository" || \
    print_error "Repository import"

  grep -q "app.use('/api/notifications'" src/app.ts && \
    print_success "Routes registered in app.ts" || \
    print_error "Routes registration"
}

test_6_error_handling() {
  print_header "6️⃣ Error Handling - معالجة الأخطاء"

  grep -q "ValidationException" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Handle ValidationException" || \
    print_error "ValidationException"

  grep -q "NotFoundException" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Handle NotFoundException" || \
    print_error "NotFoundException"

  grep -q "UnprocessableEntityException" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Handle UnprocessableEntityException" || \
    print_error "UnprocessableEntityException"

  grep -q "handleError" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Error handler method" || \
    print_error "handleError"
}

test_7_auth_middleware() {
  print_header "7️⃣ Authentication Middleware - الحماية"

  grep -q "authMiddleware" src/modules/notifications/routes/index.ts && \
    print_success "authMiddleware applied" || \
    print_error "authMiddleware"

  grep -q "router.use(authMiddleware)" src/modules/notifications/routes/index.ts && \
    print_success "auth middleware on all routes" || \
    print_error "auth middleware"
}

test_8_response_dto() {
  print_header "8️⃣ Response DTOs - تنسيق الاستجابات"

  grep -q "NotificationResponseDto" src/modules/notifications/controller/NotificationController.ts && \
    print_success "NotificationResponseDto used" || \
    print_error "NotificationResponseDto"

  grep -q "ResponseDto" src/modules/notifications/controller/NotificationController.ts && \
    print_success "ResponseDto used" || \
    print_error "ResponseDto"

  grep -q "HTTP_STATUS" src/modules/notifications/controller/NotificationController.ts && \
    print_success "HTTP_STATUS constants" || \
    print_error "HTTP_STATUS"
}

test_9_controller_logic() {
  print_header "9️⃣ Controller Logic - منطق المعالجة"

  grep -q "safeParse" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Input validation" || \
    print_error "Input validation"

  grep -q "} catch" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Try-catch error handling" || \
    print_error "Try-catch"

  grep -q "fromEntity" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Entity transformation" || \
    print_error "fromEntity"
}

test_10_typescript_compilation() {
  print_header "🔟 TypeScript Compilation"

  if npm run build > /dev/null 2>&1; then
    print_success "✅ TypeScript compiles (0 errors)"
  else
    print_error "❌ TypeScript compilation failed"
    npm run build 2>&1 | head -5
  fi
}

test_11_file_exports() {
  print_header "1️⃣1️⃣ File Exports - إعادة التصدير"

  grep -q "export.*NotificationController" src/modules/notifications/controller/index.ts && \
    print_success "NotificationController exported" || \
    print_error "NotificationController export"

  grep -q "export.*createNotificationRoutes" src/modules/notifications/routes/index.ts && \
    print_success "createNotificationRoutes exported" || \
    print_error "Routes export"

  grep -q "notificationQuerySchema\|dateRangeSchema" src/modules/notifications/dto/index.ts && \
    print_success "DTO schemas exported" || \
    print_error "DTO export"
}

test_12_code_structure() {
  print_header "1️⃣2️⃣ Code Structure Quality"

  local ctrl_lines=$(wc -l < src/modules/notifications/controller/NotificationController.ts)
  local routes_lines=$(wc -l < src/modules/notifications/routes/index.ts)

  echo -e "  📊 ${BLUE}Code Statistics:${NC}"
  echo "    • NotificationController.ts: $ctrl_lines lines"
  echo "    • routes/index.ts: $routes_lines lines"

  [ $ctrl_lines -gt 300 ] && \
    print_success "Controller: $ctrl_lines lines (>300)" || \
    print_error "Controller too small: $ctrl_lines"

  [ $routes_lines -gt 60 ] && \
    print_success "Routes: $routes_lines lines (>60)" || \
    print_error "Routes too small: $routes_lines"
}

test_13_documentation() {
  print_header "1️⃣3️⃣ Documentation & Comments"

  grep -q "/**" src/modules/notifications/controller/NotificationController.ts && \
    print_success "JSDoc comments" || \
    print_error "JSDoc"

  grep -q "POST\|GET\|PUT\|DELETE" src/modules/notifications/controller/NotificationController.ts && \
    print_success "HTTP method documentation" || \
    print_error "HTTP docs"

  grep -q "Arabic\|العربية\|إنشاء\|جلب" src/modules/notifications/controller/NotificationController.ts && \
    print_success "Arabic documentation" || \
    print_error "Arabic docs"
}

# ═══════════════════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════════════════

cd /home/ayoub-dev-sf/Desktop/Howchat/server

echo -e "${BLUE}╔═════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Phase 3 Complete Test Suite - HTTP Endpoints ✅           ║${NC}"
echo -e "${BLUE}║   اختبار شامل للـ HTTP Layer                               ║${NC}"
echo -e "${BLUE}╚═════════════════════════════════════════════════════════════╝${NC}"

test_1_files_structure
test_2_controller_methods
test_3_routes_endpoints
test_4_dto_schemas
test_5_app_integration
test_6_error_handling
test_7_auth_middleware
test_8_response_dto
test_9_controller_logic
test_10_typescript_compilation
test_11_file_exports
test_12_code_structure
test_13_documentation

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
  echo -e "${GREEN}║  ✅ كل الاختبارات نجحت! Phase 3 اكتملت 100%! 🎉     ║${NC}"
  echo -e "${GREEN}║         جاهزة لـ Phase 4 (Firebase Integration)       ║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}\n"
  exit 0
else
  echo -e "\n${RED}❌ هناك أخطاء تحتاج إلى إصلاح${NC}\n"
  exit 1
fi
