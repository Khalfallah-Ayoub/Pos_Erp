# 🚀 Firebase Notifications - Quick Reference & Commands

## 📋 Quick Setup Summary

### 1. Firebase Console Setup (5 دقائق)
```bash
# Go to: https://console.firebase.google.com
# 1. Create new project: "howchat-notifications"
# 2. Enable Cloud Messaging
# 3. Service Accounts → Generate new private key (JSON)
# 4. Copy the JSON content
```

### 2. Install Dependencies (2 دقائق)
```bash
cd /home/ayoub-dev-sf/Desktop/Howchat/server
npm install firebase-admin
```

### 3. Environment Configuration (1 دقيقة)
```bash
# .env file - أضف هذه المتغيرات:
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="your-private-key-here"
FIREBASE_CLIENT_EMAIL=your-client-email@firebase.com

# Notification Settings
NOTIFICATION_ENABLED=true
NOTIFICATION_TTL=604800  # 7 days
NOTIFICATION_MAX_RETRIES=3
NOTIFICATION_QUEUE_WORKERS=5
```

---

## 🏗️ Project Structure

```
src/modules/notifications/
├── controller/
│   └── NotificationController.ts ...................... HTTP endpoints
├── service/
│   ├── NotificationService.ts ......................... Business logic
│   ├── FirebaseService.ts ............................. Firebase integration
│   └── NotificationQueueService.ts .................... Async queue
├── repository/
│   └── NotificationRepository.ts ....................... Database access
├── dto/
│   ├── notification.dto.ts ............................ Zod schemas
│   └── response.dto.ts ................................ Response formatting
├── interfaces/
│   ├── INotification.ts ............................... Domain contracts
│   ├── INotificationService.ts ........................ Service interface
│   └── IFirebaseService.ts ............................ Firebase interface
├── routes/
│   └── notificationRoutes.ts .......................... Express routes
├── events/
│   └── NotificationTriggers.ts ........................ Auto-triggers
└── index.ts ....................................... Module export

src/shared/services/firebase/
├── FirebaseAdmin.ts .................................. Firebase singleton
├── FirebaseNotificationService.ts ..................... Send logic
└── index.ts .......................................... Exports
```

---

## 🔧 Implementation Checklist

### Phase 1: Firebase Setup ✓
- [ ] Create Firebase project
- [ ] Generate service account key
- [ ] Extract and save credentials
- [ ] Add to .env file
- [ ] Install firebase-admin package

### Phase 2: Core Module ✓
- [ ] Create NotificationRepository
- [ ] Create NotificationService
- [ ] Create NotificationController
- [ ] Create DTOs with Zod validation
- [ ] Create TypeScript interfaces

### Phase 3: Firebase Integration ✓
- [ ] Create FirebaseAdmin singleton
- [ ] Create FirebaseNotificationService
- [ ] Implement send logic
- [ ] Add error handling
- [ ] Add retry logic

### Phase 4: Routes & Endpoints ✓
- [ ] Create notification routes
- [ ] Register routes in app.ts
- [ ] Add auth middleware
- [ ] Test endpoints

### Phase 5: Auto-Triggers ✓
- [ ] Create NotificationTriggers class
- [ ] Hook into SalesService
- [ ] Hook into TasksService
- [ ] Hook into StockService
- [ ] Hook into DebtService

### Phase 6: Testing
- [ ] Unit tests for service
- [ ] Integration tests for endpoints
- [ ] Firebase send tests
- [ ] Error handling tests

---

## 🌐 API Endpoints

### User Endpoints (نعم محمي)

#### جلب الإشعارات
```bash
GET /api/notifications?page=1&limit=20&isRead=false&type=TASK_ASSIGNED
```

#### جلب إشعار واحد
```bash
GET /api/notifications/{id}
```

#### وضع علامة كمقروء
```bash
PUT /api/notifications/{id}/read
```

#### وضع علامة كل الإشعارات كمقروء
```bash
PUT /api/notifications/read-all
```

#### حذف إشعار
```bash
DELETE /api/notifications/{id}
```

#### حذف جميع الإشعارات المقروءة
```bash
DELETE /api/notifications/delete-all
```

### Admin Endpoints (Admin فقط)

#### إرسال إشعار يدوي
```bash
POST /api/notifications/send-manual
Body: { userId, type, title, body, data }
```

#### إرسال إشعار لرتبة
```bash
POST /api/notifications/send-to-role
Body: { role, type, title, body, data }
```

#### إحصائيات الإشعارات
```bash
GET /api/notifications/stats
```

### Auth Endpoints

#### تسجيل FCM Token
```bash
POST /auth/register-device
Body: { fcmToken, deviceId }
```

---

## 🛠️ Installation Commands

### 1. Firebase Setup
```bash
# Create config file
mkdir -p src/config/firebase
touch src/config/firebase/serviceAccount.json

# Copy private key from Firebase Console into serviceAccount.json
```

### 2. Install Package
```bash
npm install firebase-admin
npm install --save-dev @types/firebase-admin
```

### 3. Create Core Files
```bash
# Directories
mkdir -p src/modules/notifications/{controller,service,repository,dto,interfaces,routes,events}
mkdir -p src/shared/services/firebase

# Core files - will be created in implementation
touch src/modules/notifications/index.ts
touch src/shared/services/firebase/index.ts
```

### 4. Test Firebase Connection
```bash
# Create test file
cat > test-firebase.ts << 'EOF'
import { initializeFirebase, getFirebaseMessaging } from './src/shared/services/firebase/FirebaseAdmin';

async function testFirebase() {
  try {
    initializeFirebase();
    const messaging = getFirebaseMessaging();
    console.log('✅ Firebase connected successfully');
  } catch (error) {
    console.error('❌ Firebase connection failed:', error);
  }
}

testFirebase();
EOF

# Run test
npx ts-node test-firebase.ts
```

---

## 📊 Database Schema (موجود بالفعل)

### Notification Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,  -- ENUM: SALE_COMPLETED, TASK_ASSIGNED, etc
  title VARCHAR(100) NOT NULL,
  body VARCHAR(500) NOT NULL,
  data JSONB,  -- Additional structured data
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,
  fcm_sent BOOLEAN DEFAULT FALSE,
  fcm_sent_at TIMESTAMP,
  fcm_error VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),

  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_type (type),
  INDEX idx_created_at (created_at)
);
```

### User FCM Fields
```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS fcm_token VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS device_id VARCHAR(100);
```

✅ **Already in Prisma schema!** No migrations needed!

---

## 🚨 Common Errors & Solutions

### Error 1: Firebase Admin SDK not initialized
```
Error: Unable to parse service account
Solution: Check FIREBASE_PRIVATE_KEY format in .env
- Must be escaped properly (use \n instead of newlines)
- Or load from JSON file directly
```

### Error 2: FCM Token invalid
```
Error: Invalid registration token provided
Solution:
- Token must be from the same Firebase project
- Token expires after app uninstall
- Ensure client app is correctly initialized
```

### Error 3: Permission denied
```
Error: Error creating credential (401)
Solution:
- Check Firebase credentials in .env
- Verify service account has Messaging permissions
- Regenerate service account key if needed
```

### Error 4: Module not found
```
Error: Cannot find module 'firebase-admin'
Solution: npm install firebase-admin
```

---

## 🧪 Testing Commands

### 1. Manual Test - Register Device
```bash
curl -X POST http://localhost:3000/auth/register-device \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fcmToken": "dKlxbJ3j...",
    "deviceId": "android_12345"
  }'
```

### 2. Manual Test - Get Notifications
```bash
curl -X GET http://localhost:3000/api/notifications?page=1&limit=20 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Manual Test - Send Manual Notification (Admin)
```bash
curl -X POST http://localhost:3000/api/notifications/send-manual \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-uuid",
    "type": "SYSTEM",
    "title": "Test",
    "body": "This is a test notification",
    "data": { "testKey": "testValue" }
  }'
```

### 4. Test Script
```bash
#!/bin/bash
# test-notifications.sh

# Test variables
TOKEN="your-token-here"
BASE_URL="http://localhost:3000"

echo "Testing Notifications API..."

# Register device
echo "1. Registering device..."
curl -X POST $BASE_URL/auth/register-device \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fcmToken": "test-token", "deviceId": "test-device"}'

# Get notifications
echo -e "\n2. Fetching notifications..."
curl -X GET "$BASE_URL/api/notifications?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# Mark as read
echo -e "\n3. Marking notification as read..."
NOTIF_ID="notification-uuid-here"
curl -X PUT "$BASE_URL/api/notifications/$NOTIF_ID/read" \
  -H "Authorization: Bearer $TOKEN"

echo -e "\nTests completed!"
```

---

## 📈 Performance Considerations

### 1. Database Optimization
```sql
-- Add these indexes for performance
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_type_created ON notifications(type, created_at);
```

### 2. Caching Strategy (optional)
```typescript
// Cache frequently accessed data
// E.g., unread counts per user
const unreadCountCache = new Map<string, number>();
```

### 3. Batch Operations
```typescript
// For sending to multiple users
// Use multicast instead of individual sends
messaging.sendMulticast(messages);
```

### 4. Queue System (BullMQ)
```bash
npm install bullmq redis
# For async notification processing
```

---

## 📚 References & Documentation

- [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
- [Firebase Admin SDK](https://firebase.google.com/docs/reference/admin)
- [Firebase Messaging Docs](https://firebase.google.com/docs/reference/admin/node/admin.messaging.Messaging)
- [Send Priority Notification](https://firebase.google.com/docs/notifications/android/send-fcm)

---

## ✅ Next Steps After Implementation

1. **Create test suite**
   - Unit tests for service
   - Integration tests for endpoints
   - Firebase mock testing

2. **Frontend integration**
   - Flutter/React Native FCM setup
   - Token registration
   - Notification display

3. **Monitoring**
   - Add logging for deliveries
   - Track failure rates
   - Analytics dashboard

4. **Performance tuning**
   - Implement queue system if needed
   - Add Redis caching
   - Optimize database queries

---

**الحالة:** جاهز للبدء 🚀
**آخر تحديث:** 27/03/2026
