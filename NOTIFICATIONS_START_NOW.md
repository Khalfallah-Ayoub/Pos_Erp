# 🚀 Firebase Notifications - START NOW Checklist

**الحالة:** جاهز للبدء الفوري
**الوقت المتوقع:** 5 دقائق للإعداد الأولي
**التاريخ:** 27 مارس 2026

---

## ⚡ خطوات البدء الفوري (5 دقائق)

### الخطوة 1️⃣: إنشاء Firebase Project (2 دقيقة)
```
[  ] اذهب إلى https://console.firebase.google.com
[  ] انقر "Create a new project"
[  ] اسم المشروع: "howchat-notifications"
[  ] اختر البلد/المنطقة
[  ] انقر "Create project"
[  ] انتظر حتى ينتهي (1 دقيقة)
```

### الخطوة 2️⃣: فعّل Cloud Messaging (1 دقيقة)
```
[  ] افتح المشروع الجديد
[  ] اذهب إلى: Build → Cloud Messaging
[  ] انقر "Enable" (في الأعلى)
[  ] انتظر التفعيل
```

### الخطوة 3️⃣: أنشئ Service Account (1 دقيقة)
```
[  ] اذهب إلى: Project Settings (⚙️) → Service Accounts
[  ] اختر Python (أو أي لغة)
[  ] انقر "Generate new private key"
[  ] احفظ ملف JSON (دقق على الموقع)
```

### الخطوة 4️⃣: أضف المفتاح إلى .env (1 دقيقة)
```bash
# افتح: /home/ayoub-dev-sf/Desktop/Howchat/server/.env

# أضف هذه الأسطر في النهاية:
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nxxx...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project-id.iam.gserviceaccount.com

NOTIFICATION_ENABLED=true
NOTIFICATION_TTL=604800
NOTIFICATION_MAX_RETRIES=3
```

---

## 🔧 تثبيت المتطلبات (أقل من دقيقة)

```bash
cd /home/ayoub-dev-sf/Desktop/Howchat/server

# تثبيت firebase-admin
npm install firebase-admin

# جاهز! ✅
```

---

## 📝 المهام الرئيسية - بالترتيب

### المرحلة 1: Firebase Base (ساعة)

- [ ] **Task 1.1:** Firebase Setup ✅ (تم أعلاه)
- [ ] **Task 1.2:** تثبيت firebase-admin ✅ (تم أعلاه)
- [ ] **Task 1.3:** إنشاء `src/shared/services/firebase/FirebaseAdmin.ts`
  - [ ] Singleton pattern
  - [ ] initializeFirebase()
  - [ ] getFirebaseApp()
  - [ ] getFirebaseMessaging()

- [ ] **Task 1.4:** إنشاء `src/shared/services/firebase/FirebaseNotificationService.ts`
  - [ ] sendNotification() method
  - [ ] sendMulticast() method
  - [ ] Error handling

- [ ] **Task 1.5:** إنشاء `src/config/firebase.ts` (environment config)

---

### المرحلة 2: Notifications Module Interfaces (30 دقيقة)

- [ ] **Task 2.1:** إنشاء `src/modules/notifications/interfaces/INotification.ts`
  - [ ] INotification interface
  - [ ] ICreateNotificationData
  - [ ] ISendNotificationResult

- [ ] **Task 2.2:** إنشاء `src/modules/notifications/interfaces/INotificationService.ts`
  - [ ] INotificationService interface
  - [ ] INotificationRepository interface
  - [ ] IFirebaseService interface

- [ ] **Task 2.3:** إنشاء `src/modules/notifications/interfaces/index.ts`
  - [ ] Export all interfaces

---

### المرحلة 3: DTOs و Validation (30 دقيقة)

- [ ] **Task 3.1:** إنشاء `src/modules/notifications/dto/notification.dto.ts`
  - [ ] createNotificationSchema (Zod)
  - [ ] registerDeviceSchema
  - [ ] sendManualNotificationSchema
  - [ ] sendToRoleSchema
  - [ ] queryNotificationsSchema

- [ ] **Task 3.2:** إنشاء `src/modules/notifications/dto/response.dto.ts`
  - [ ] NotificationResponseDto class
  - [ ] fromEntity() method
  - [ ] fromEntities() method

- [ ] **Task 3.3:** إنشاء `src/modules/notifications/dto/index.ts`
  - [ ] Export DTOs

---

### المرحلة 4: Repository Layer (1 ساعة)

- [ ] **Task 4.1:** إنشاء `src/modules/notifications/repository/NotificationRepository.ts`
  - [ ] create()
  - [ ] findById()
  - [ ] findByUser()
  - [ ] markAsRead()
  - [ ] markAllAsRead()
  - [ ] delete()
  - [ ] deleteAllRead()
  - [ ] updateFCMStatus()
  - [ ] getUnreadCount()
  - [ ] getUsersByRole()

- [ ] **Task 4.2:** إنشاء `src/modules/notifications/repository/index.ts`

---

### المرحلة 5: Service Layer (1.5 ساعة)

- [ ] **Task 5.1:** إنشاء `src/modules/notifications/service/NotificationService.ts`
  - [ ] createAndSend()
  - [ ] sendToUser()
  - [ ] sendToRole()
  - [ ] getUserNotifications()
  - [ ] getNotificationById()
  - [ ] markAsRead()
  - [ ] markAllAsRead()
  - [ ] deleteNotification()
  - [ ] deleteAllRead()
  - [ ] registerFCMToken()
  - [ ] resendFailedNotifications()

- [ ] **Task 5.2:** إنشاء `src/modules/notifications/service/index.ts`

---

### المرحلة 6: Controller (1 ساعة)

- [ ] **Task 6.1:** إنشاء `src/modules/notifications/controller/NotificationController.ts`
  - [ ] getNotifications()
  - [ ] getNotification()
  - [ ] markAsRead()
  - [ ] markAllAsRead()
  - [ ] deleteNotification()
  - [ ] deleteAllRead()

- [ ] **Task 6.2:** إنشاء `src/modules/notifications/controller/AdminNotificationController.ts` (اختياري)
  - [ ] sendManual()
  - [ ] sendToRole()
  - [ ] getStats()

- [ ] **Task 6.3:** إنشاء `src/modules/notifications/controller/index.ts`

---

### المرحلة 7: Routes (30 دقيقة)

- [ ] **Task 7.1:** إنشاء `src/modules/notifications/routes/notificationRoutes.ts`
  - [ ] GET /api/notifications
  - [ ] GET /api/notifications/:id
  - [ ] PUT /api/notifications/:id/read
  - [ ] PUT /api/notifications/read-all
  - [ ] DELETE /api/notifications/:id
  - [ ] DELETE /api/notifications/delete-all
  - [ ] POST /api/notifications/send-manual (Admin)
  - [ ] POST /api/notifications/send-to-role (Admin)
  - [ ] GET /api/notifications/stats (Admin)

- [ ] **Task 7.2:** إنشاء `src/modules/notifications/routes/index.ts`

---

### المرحلة 8: Module Integration (30 دقيقة)

- [ ] **Task 8.1:** إنشاء `src/modules/notifications/index.ts`
  - [ ] Export everything

- [ ] **Task 8.2:** تحديث `src/app.ts`
  - [ ] استيراد NotificationController
  - [ ] إنشاء NotificationService
  - [ ] إنشاء NotificationRepository
  - [ ] استيراد createNotificationRoutes
  - [ ] تسجيل routes: `app.use('/api/notifications', createNotificationRoutes(...))`

- [ ] **Task 8.3:** تحديث `src/modules/auth/controller/AuthController.ts`
  - [ ] إضافة registerDevice() method
  - [ ] validation مع registerDeviceSchema

- [ ] **Task 8.4:** تحديث `src/modules/auth/routes/authRoutes.ts`
  - [ ] إضافة POST /auth/register-device

---

### المرحلة 9: Auto-Triggers (1.5 ساعة)

- [ ] **Task 9.1:** إنشاء `src/modules/notifications/events/NotificationTriggers.ts`
  - [ ] onSaleCompleted()
  - [ ] onTaskAssigned()
  - [ ] onTaskUpdated()
  - [ ] onTaskCompleted()
  - [ ] onDeliveryCompleted()
  - [ ] onPaymentReceived()
  - [ ] onStockLow()
  - [ ] onDebtReminder()

- [ ] **Task 9.2:** تحديث `src/modules/sales/service/SalesService.ts`
  - [ ] inject NotificationTriggers
  - [ ] استدعاء onSaleCompleted() بعد الحفظ

- [ ] **Task 9.3:** تحديث `src/modules/tasks/service/TaskService.ts`
  - [ ] inject NotificationTriggers
  - [ ] استدعاء onTaskAssigned() عند الإنشاء
  - [ ] استدعاء onTaskCompleted() عند الأكمال

- [ ] **Task 9.4:** تحديث `src/modules/stock-management/service/StockService.ts`
  - [ ] استدعاء onStockLow() عند انخفاض المخزون

- [ ] **Task 9.5:** تحديث `src/modules/debts/service/DebtService.ts`
  - [ ] استدعاء onDebtReminder() عند استحقاق الدين

---

### المرحلة 10: Testing (1.5 ساعة)

- [ ] **Task 10.1:** إنشاء `server/test-notifications-api.sh`
  - [ ] اختبار Register Device
  - [ ] اختبار Get Notifications
  - [ ] اختبار Mark As Read
  - [ ] اختبار Delete
  - [ ] اختبار Send Manual (Admin)

- [ ] **Task 10.2:** اختبار يدوي
  - [ ] تسجيل جهاز
  - [ ] محاكاة عملية بيع
  - [ ] التحقق من الإشعار
  - [ ] علامة مقروء
  - [ ] حذف إشعار

- [ ] **Task 10.3:** اختبار Firebase
  - [ ] التحقق من الاتصال
  - [ ] محاكاة إرسال رسالة
  - [ ] معالجة الأخطاء

---

## 📋 ملخص الملفات المطلوبة

### Files to Create (12 ملف):
```
✅ src/shared/services/firebase/FirebaseAdmin.ts
✅ src/shared/services/firebase/FirebaseNotificationService.ts
✅ src/shared/services/firebase/index.ts
✅ src/config/firebase.ts
✅ src/modules/notifications/interfaces/INotification.ts
✅ src/modules/notifications/interfaces/INotificationService.ts
✅ src/modules/notifications/interfaces/index.ts
✅ src/modules/notifications/dto/notification.dto.ts
✅ src/modules/notifications/dto/response.dto.ts
✅ src/modules/notifications/dto/index.ts
✅ src/modules/notifications/repository/NotificationRepository.ts
✅ src/modules/notifications/repository/index.ts
✅ src/modules/notifications/service/NotificationService.ts
✅ src/modules/notifications/service/index.ts
✅ src/modules/notifications/controller/NotificationController.ts
✅ src/modules/notifications/controller/AdminNotificationController.ts
✅ src/modules/notifications/controller/index.ts
✅ src/modules/notifications/routes/notificationRoutes.ts
✅ src/modules/notifications/routes/index.ts
✅ src/modules/notifications/events/NotificationTriggers.ts
✅ src/modules/notifications/index.ts
✅ server/test-notifications-api.sh
```

### Files to Modify (8 ملفات):
```
✏️ .env (إضافة Firebase credentials)
✏️ package.json (firebase-admin بالفعل يجب تثبيته)
✏️ src/app.ts (تسجيل module و routes)
✏️ src/modules/auth/controller/AuthController.ts (registerDevice)
✏️ src/modules/auth/routes/authRoutes.ts (registerDevice route)
✏️ src/modules/sales/service/SalesService.ts (trigger)
✏️ src/modules/tasks/service/TaskService.ts (trigger)
✏️ src/modules/stock-management/service/StockService.ts (trigger)
```

---

## ⏱️ الجدول الزمني المقترح

| اليوم | المرحلة | الوقت | الساعة |
|------|--------|-------|--------|
| 27/3 | Phase 1+2 | 1.5 ساعة | 9:00 - 10:30 |
| 27/3 | Phase 3+4 | 1 ساعة | 10:30 - 11:30 |
| 27/3 | Phase 5+6+7 | 2.5 ساعة | 11:30 - 14:00 |
| 27/3 | Phase 8+9 | 2 ساعة | 14:30 - 16:30 |
| 28/3 | Phase 10 | 1.5 ساعة | 9:00 - 10:30 |
| 28/3 | تعديلات وإصلاحات | 1 ساعة | 10:30 - 11:30 |
| **المجموع** | | **9.5 ساعات** | |

---

## 🎯 معايير الإكمال

### Phase Completion Criteria:

**Phase 1:** ✅ Firebase يتصل بدون أخطاء
```bash
# اختبار: npm run dev (لا أخطاء في Firebase initialization)
```

**Phase 2-4:** ✅ في Prisma schema مع TypeScript
```bash
# اختبار: npm run dev (لا أخطاء في compilation)
```

**Phase 5-7:** ✅ جميع الـ endpoints تستجيب
```bash
curl http://localhost:3000/api/notifications \
  -H "Authorization: Bearer TOKEN" \
  # يجب يرجع 200
```

**Phase 8-9:** ✅ triggers تعمل تلقائياً
```bash
# اختبار: إنشاء بيع / مهمة -> يظهر إشعار في DB
```

**Phase 10:** ✅ جميع الاختبارات green
```bash
bash server/test-notifications-api.sh
# يجب يطبع: ✓ 25/25 tests passed
```

---

## 🆘 إذا حصلت على أخطاء

### Error 1: Firebase not initialized
```
❌ Solution: تأكد من متغيرات .env
```

### Error 2: Module not found
```
npm install firebase-admin
```

### Error 3: Compilation errors
```
npm run build
```

### Error 4: Database errors
```
npx prisma generate
```

---

## 🚀 الخطوة التالية الآن

```bash
# 1. اذهب إلى Firebase Console الآن
https://console.firebase.google.com

# 2. اتبع خطوات البدء الفوري  (5 دقائق)

# 3. عد هنا وابدأ المرحلة 1
# -> إنشاء FirebaseAdmin.ts
# -> إنشاء FirebaseNotificationService.ts

# 4. اختبر الاتصال
npm run dev
# يجب تري: "✅ Firebase initialized"
```

---

**الحالة:** جاهز الآن! 🚀
**لا تأخير - ابدأ الآن!**

---
