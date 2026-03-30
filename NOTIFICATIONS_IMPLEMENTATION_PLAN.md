# 🔔 خطة شاملة لتطبيق نظام الإشعارات عبر Firebase

**التاريخ:** 27/03/2026
**الحالة:** 📋 في المرحلة التخطيطية
**المسؤول:** Backend Team

---

## 📑 جدول المحتويات
1. [التحليل الحالي](#التحليل-الحالي)
2. [متطلبات النظام](#متطلبات-النظام)
3. [حالة قاعدة البيانات](#حالة-قاعدة-البيانات)
4. [العمارة المقترحة](#العمارة-المقترحة)
5. [الـ Endpoints المطلوبة](#الـ-endpoints-المطلوبة)
6. [خطة التنفيذ التفصيلية](#خطة-التنفيذ-التفصيلية)
7. [التقديرات والجدول الزمني](#التقديرات-والجدول-الزمني)

---

## 🔍 التحليل الحالي

### ✅ ما هو موجود:

#### 1. **قاعدة البيانات**
- ✅ جدول `Notification` مكتمل في Prisma schema
- ✅ `fcmToken` و `deviceId` موجودة في جدول `users`
- ✅ حقول متقدمة: `fcmSent`, `fcmSentAt`, `fcmError` للتتبع
- ✅ أنواع إشعارات محددة: `NotificationType` enum بـ 12 نوع

#### 2. **الـ Endpoints الموجودة**
```typescript
// في auth routes (للتسجيل)
POST /auth/register-device

// لـ FCM Token update (موجود كـ TODO)
POST /auth/register-device  // يحتاج تكملة
```

#### 3. **البنية الموجودة**
- ✅ Clean Architecture متكاملة
- ✅ Module-based structure جاهزة
- ✅ Exception handling موجود
- ✅ DTO pattern متبع

### ❌ ما هو ناقص:

#### 1. **Firebase**
- ❌ Firebase SDK غير مثبت
- ❌ Firebase Admin SDK غير مثبت
- ❌ إعدادات Firebase غير موجودة
- ❌ Private key file غير موجود

#### 2. **Notifications Module**
- ❌ Notifications module غير موجود
- ❌ Notification service غير موجود
- ❌ Notification controller غير موجود
- ❌ Notification repository غير موجود
- ❌ Notification routes غير موجودة

#### 3. **الـ Endpoints**
- ❌ GET /api/notifications (جلب الإشعارات)
- ❌ GET /api/notifications/:id (جلب إشعار واحد)
- ❌ PUT /api/notifications/:id/read (وضع علامة مقروء)
- ❌ DELETE /api/notifications/:id (حذف إشعار)
- ❌ POST /api/notifications/send (إرسال إشعار يدوي)
- ❌ GET /api/notifications/stats (إحصائيات الإشعارات)

#### 4. **الأتمتة**
- ❌ Automatic notification triggers غير موجودة
- ❌ Event listeners للعمليات
- ❌ Queue system للإشعارات البطيئة

---

## 📋 متطلبات النظام

### 1. **Firebase Requirements**

#### المتطلبات الأساسية:
```bash
# Packages المطلوبة
firebase-admin         # Admin SDK
dotenv                 # متغيرات البيئة (موجود)
uuid                   # معرفات فريدة (موجود)
```

#### متغيرات البيئة المطلوبة:
```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email

# Notification Settings
NOTIFICATION_ENABLED=true
NOTIFICATION_TTL=604800  # 7 أيام
NOTIFICATION_MAX_RETRIES=3
```

### 2. **قاعدة البيانات - الحالة الحالية**

#### جدول Notification (موجود بالفعل):
```prisma
model Notification {
  id          String            @id @default(uuid())
  userId      String
  user        User              @relation(fields: [userId], references: [id], onDelete: Cascade)

  type        NotificationType  // SALE_COMPLETED, TASK_ASSIGNED, etc
  title       String
  body        String
  data        Json?             // بيانات إضافية

  isRead      Boolean           @default(false)
  readAt      DateTime?

  // للـ Firebase
  fcmSent     Boolean           @default(false)
  fcmSentAt   DateTime?
  fcmError    String?

  createdAt   DateTime          @default(now())

  @@index([userId])
  @@index([isRead])
  @@index([type])
  @@index([createdAt])
  @@map("notifications")
}
```

#### جدول User (فيه التعديلات!):
```prisma
model User {
  // ... other fields
  fcmToken          String?     @map("fcm_token")
  deviceId          String?     @map("device_id")
  notifications     Notification[]
  // ... other fields
}
```

#### NotificationType enum (موجود):
```typescript
enum NotificationType {
  SALE_COMPLETED         // البيع اكتمل
  TASK_ASSIGNED          // مهمة موكلة
  TASK_UPDATED           // مهمة محدثة
  TASK_COMPLETED         // مهمة اكتملت
  DELIVERY_PICKED        // الطلب التُقِط
  DELIVERY_COMPLETED     // التوصيل اكتمل
  PAYMENT_RECEIVED       // دفع استُقبِل
  STOCK_LOW              // المخزون قليل
  DEBT_REMINDER          // تذكير بالدين
  SYSTEM                 // إشعار نظام عام
  SYNC_COMPLETED         // المزامنة اكتملت
}
```

✅ **النتيجة:** قاعدة البيانات جاهزة 100% - لا تحتاج تعديلات!

---

## 🏗️ العمارة المقترحة

### 1. **Notifications Module Structure**

```
src/modules/notifications/
├── controller/
│   ├── NotificationController.ts    # HTTP Handlers
│   └── index.ts
├── service/
│   ├── NotificationService.ts       # Business Logic
│   ├── FirebaseService.ts           # Firebase Integration
│   └── index.ts
├── repository/
│   ├── NotificationRepository.ts    # Database Access
│   └── index.ts
├── dto/
│   ├── notification.dto.ts           # Zod Validation Schemas
│   ├── response.dto.ts               # Response DTOs
│   └── index.ts
├── interfaces/
│   ├── INotification.ts              # Domain Interfaces
│   ├── INotificationService.ts       # Service Interface
│   ├── INotificationRepository.ts    # Repository Interface
│   ├── IFirebaseService.ts           # Firebase Interface
│   └── index.ts
├── routes/
│   ├── notificationRoutes.ts         # Express Routes
│   └── index.ts
├── events/
│   ├── notification.events.ts        # Event Emitters
│   └── index.ts
└── index.ts                          # Module Export
```

### 2. **Firebase Service Architecture**

```
src/shared/services/
├── firebase/
│   ├── FirebaseAdmin.ts              # Firebase Singleton
│   ├── FirebaseNotificationService.ts # Notification Send Logic
│   └── index.ts
├── notification/
│   ├── NotificationQueue.ts          # Queue for async send
│   ├── NotificationTriggers.ts       # Auto-trigger logic
│   └── index.ts
└── index.ts
```

### 3. **Integration Points**

```
┌─────────────────────┐
│   CLIENT (Mobile)   │
└──────────┬──────────┘
           │ FCM Token
           ▼
┌─────────────────────┐
│  Firebase Cloud     │ ◄─── receives token
│  Messaging (FCM)    │
│                     │◄─────┐
└──────────┬──────────┘      │
           │                 │
           │ sends push      │
           │                 │
           ▼                 │
     Device App         send notification
           │                 │
           │                 │
     ┌─────▼─────┐           │
     │  Backend   │───────────┘
     │ (Node.js)  │
     │            │
     │ Services   │
     │ Triggers   │
     │ Events     │
     └────┬────────┘
          │
          │ saves to DB
          │
     ┌────▼─────────┐
     │  PostgreSQL  │
     │ Notification │
     └──────────────┘
```

---

## 🔌 الـ Endpoints المطلوبة

### ### 1. **Notification Management** (بدون Auth - select)

#### ✅ POST /auth/register-device
**الغرض:** تسجيل FCM Token الجديد للمستخدم
**الحماية:** نعم (Auth Required)

```bash
POST /auth/register-device
Authorization: Bearer {token}
Content-Type: application/json

{
  "fcmToken": "dKlxbJ3j...",
  "deviceId": "android_12345"
}

Response (200):
{
  "success": true,
  "data": {
    "message": "تم تسجيل الجهاز بنجاح",
    "fcmToken": "dKlxbJ3j...",
    "deviceId": "android_12345"
  }
}
```

---

### 2. **Notification Retrieval**

#### GET /api/notifications
**الغرض:** جلب جميع إشعارات المستخدم
**الحماية:** نعم
**الترتيب:** الأحدث أولاً

```bash
GET /api/notifications?page=1&limit=20&isRead=false&type=TASK_ASSIGNED
Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "type": "TASK_ASSIGNED",
        "title": "مهمة جديدة",
        "body": "تم إسناد مهمة بيع لك",
        "data": {
          "taskId": "task_123",
          "priority": "high"
        },
        "isRead": false,
        "readAt": null,
        "fcmSent": true,
        "fcmSentAt": "2026-03-27T10:00:00Z",
        "createdAt": "2026-03-27T10:00:00Z"
      }
    ],
    "unreadCount": 5,
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

#### GET /api/notifications/:id
**الغرض:** جلب إشعار واحد
**الحماية:** نعم

```bash
GET /api/notifications/123abc
Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": {
    "id": "123abc",
    "type": "TASK_ASSIGNED",
    "title": "مهمة جديدة",
    "body": "تم إسناد مهمة توصيل لك",
    "data": { ... },
    "isRead": false,
    "readAt": null,
    "fcmSent": true,
    "createdAt": "2026-03-27T10:00:00Z"
  }
}
```

---

### 3. **Notification Actions**

#### PUT /api/notifications/:id/read
**الغرض:** وضع علامة إشعار كمقروء
**الحماية:** نعم

```bash
PUT /api/notifications/123abc/read
Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": {
    "id": "123abc",
    "isRead": true,
    "readAt": "2026-03-27T10:05:00Z"
  }
}
```

#### PUT /api/notifications/read-all
**الغرض:** وضع علامة جميع الإشعارات كمقروءة
**الحماية:** نعم

```bash
PUT /api/notifications/read-all
Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": {
    "updated": 5,
    "message": "تم وضع علامة على 5 إشعارات كمقروءة"
  }
}
```

#### DELETE /api/notifications/:id
**الغرض:** حذف إشعار
**الحماية:** نعم

```bash
DELETE /api/notifications/123abc
Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": {
    "message": "تم حذف الإشعار بنجاح"
  }
}
```

#### DELETE /api/notifications/delete-all
**الغرض:** حذف جميع الإشعارات المقروءة
**الحماية:** نعم

```bash
DELETE /api/notifications/delete-all
Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": {
    "deleted": 10,
    "message": "تم حذف 10 إشعارات مقروءة"
  }
}
```

---

### 4. **Admin Operations** (Admin Only)

#### POST /api/notifications/send-manual
**الغرض:** إرسال إشعار يدوي لمستخدم محدد
**الحماية:** Admin فقط

```bash
POST /api/notifications/send-manual
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "userId": "user_123",
  "type": "SYSTEM",
  "title": "إشعار مهم",
  "body": "الصيانة مجدولة الليلة من 10 م إلى 11 م",
  "data": {
    "maintenanceWindow": "22:00-23:00"
  }
}

Response (201):
{
  "success": true,
  "data": {
    "notificationId": "notif_789",
    "fcmSent": true,
    "fcmSentAt": "2026-03-27T10:00:00Z"
  }
}
```

#### POST /api/notifications/send-to-role
**الغرض:** إرسال إشعار لجميع المستخدمين برتبة معينة
**الحماية:** Admin فقط

```bash
POST /api/notifications/send-to-role
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "role": "WORKER",
  "type": "SYSTEM",
  "title": "اجتماع موظفين",
  "body": "الاجتماع الشهري غداً في الساعة 2 م"
}

Response (201):
{
  "success": true,
  "data": {
    "totalSent": 15,
    "successCount": 14,
    "failedCount": 1,
    "failedUsers": ["user_456"]
  }
}
```

#### GET /api/notifications/stats
**الغرض:** إحصائيات الإشعارات النظام
**الحماية:** Admin فقط

```bash
GET /api/notifications/stats
Authorization: Bearer {admin_token}

Response (200):
{
  "success": true,
  "data": {
    "totalSent": 1250,
    "totalRead": 987,
    "totalUnread": 263,
    "fcmSuccessRate": 94.5,
    "fcmFailedCount": 68,
    "byType": {
      "TASK_ASSIGNED": 250,
      "SALE_COMPLETED": 180,
      "DELIVERY_COMPLETED": 165,
      // ...
    },
    "last24Hours": {
      "sent": 89,
      "read": 76
    }
  }
}
```

---

## 🛠️ خطة التنفيذ التفصيلية

### **Phase 1: Setup Firebase (ساعة واحدة)**

#### 1.1 إنشاء Firebase Project
```bash
# 1. اذهب إلى https://console.firebase.google.com
# 2. أنشئ مشروع جديد (مثلاً: howchat-notifications)
# 3. فعّل Firebase Cloud Messaging
# 4. إنشِ Service Account
# 5. حمّل JSON private key
```

#### 1.2 تثبيت Firebase Admin SDK
```bash
npm install firebase-admin
```

#### 1.3 إضافة متغيرات البيئة
```env
# .env
FIREBASE_PROJECT_ID=howchat-notifications
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@...

NOTIFICATION_ENABLED=true
NOTIFICATION_TTL=604800
NOTIFICATION_MAX_RETRIES=3
```

#### 1.4 إنشاء Firebase Service Singleton
```typescript
// src/shared/services/firebase/FirebaseAdmin.ts

import admin from 'firebase-admin';
import { env } from '../../config';

let firebaseApp: admin.app.App | null = null;

export function initializeFirebase(): admin.app.App {
  if (firebaseApp) return firebaseApp;

  firebaseApp = admin.initializeApp({
    projectId: env.firebase.projectId,
    privateKey: env.firebase.privateKey,
    clientEmail: env.firebase.clientEmail,
  });

  console.log('✅ Firebase initialized');
  return firebaseApp;
}

export function getFirebaseApp(): admin.app.App {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return firebaseApp!;
}

export function getFirebaseMessaging() {
  return admin.messaging(getFirebaseApp());
}
```

---

### **Phase 2: Create Notifications Module (3 ساعات)**

#### 2.1 إنشاء Interfaces

**ملف:** `src/modules/notifications/interfaces/INotification.ts`
```typescript
import { NotificationType } from '../../../config/constants';

export interface INotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  readAt?: Date | null;
  fcmSent: boolean;
  fcmSentAt?: Date | null;
  fcmError?: string | null;
  createdAt: Date;
}

export interface ICreateNotificationData {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export interface ISendNotificationResult {
  notificationId: string;
  fcmSent: boolean;
  fcmMessageId?: string;
  error?: string;
}
```

**ملف:** `src/modules/notifications/interfaces/INotificationService.ts`
```typescript
import { INotification, ICreateNotificationData, ISendNotificationResult } from './INotification';

export interface INotificationService {
  // Create & Send
  createAndSend(data: ICreateNotificationData): Promise<ISendNotificationResult>;
  sendToUser(userId: string, data: ICreateNotificationData): Promise<ISendNotificationResult>;
  sendToRole(role: string, notification: Omit<ICreateNotificationData, 'userId'>): Promise<{
    totalSent: number;
    successCount: number;
    failedCount: number;
    failedUsers: string[];
  }>;

  // Retrieve
  getUserNotifications(userId: string, options?: {
    page?: number;
    limit?: number;
    isRead?: boolean;
    type?: string;
  }): Promise<{ notifications: INotification[]; total: number; unreadCount: number }>;
  getNotificationById(id: string): Promise<INotification | null>;

  // Update
  markAsRead(notificationId: string): Promise<INotification>;
  markAllAsRead(userId: string): Promise<number>;

  // Delete
  deleteNotification(id: string): Promise<void>;
  deleteAllRead(userId: string): Promise<number>;

  // Firebase
  registerFCMToken(userId: string, fcmToken: string, deviceId: string): Promise<void>;
  resendFailedNotifications(): Promise<number>;
}
```

#### 2.2 إنشاء DTOs

**ملف:** `src/modules/notifications/dto/notification.dto.ts`
```typescript
import { z } from 'zod';

export const createNotificationSchema = z.object({
  type: z.enum([
    'SALE_COMPLETED',
    'TASK_ASSIGNED',
    'TASK_UPDATED',
    'TASK_COMPLETED',
    'DELIVERY_PICKED',
    'DELIVERY_COMPLETED',
    'PAYMENT_RECEIVED',
    'STOCK_LOW',
    'DEBT_REMINDER',
    'SYSTEM',
    'SYNC_COMPLETED',
  ]),
  title: z.string().min(2).max(100),
  body: z.string().min(2).max(500),
  data: z.record(z.unknown()).optional(),
});

export const registerDeviceSchema = z.object({
  fcmToken: z.string().min(1, 'FCM Token مطلوب'),
  deviceId: z.string().min(1, 'معرف الجهاز مطلوب'),
});

export const sendManualNotificationSchema = z.object({
  userId: z.string().uuid(),
  ...createNotificationSchema.shape,
});

export const sendToRoleSchema = z.object({
  role: z.enum(['ADMIN', 'WORKER', 'DELIVERY_SUPERVISOR']),
  ...createNotificationSchema.shape,
});

export const queryNotificationsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  isRead: z.enum(['true', 'false']).transform(v => v === 'true').optional(),
  type: z.string().optional(),
});
```

#### 2.3 إنشاء Repository

**ملف:** `src/modules/notifications/repository/NotificationRepository.ts`
```typescript
export class NotificationRepository implements INotificationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: ICreateNotificationData): Promise<INotification> {
    return this.prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        body: data.body,
        data: data.data || null,
      },
    });
  }

  async findById(id: string): Promise<INotification | null> {
    return this.prisma.notification.findUnique({
      where: { id },
    });
  }

  async findByUser(userId: string, options?: { page?: number; limit?: number; isRead?: boolean; type?: string }) {
    const { page = 1, limit = 20, isRead, type } = options || {};
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (isRead !== undefined) where.isRead = isRead;
    if (type) where.type = type;

    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where }),
    ]);

    return { notifications, total };
  }

  async markAsRead(id: string): Promise<INotification> {
    return this.prisma.notification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(userId: string): Promise<number> {
    const result = await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
    return result.count;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.notification.delete({
      where: { id },
    });
  }

  async deleteAllRead(userId: string): Promise<number> {
    const result = await this.prisma.notification.deleteMany({
      where: { userId, isRead: true },
    });
    return result.count;
  }

  async updateFCMStatus(id: string, fcmSent: boolean, fcmMessageId?: string, error?: string): Promise<void> {
    await this.prisma.notification.update({
      where: { id },
      data: {
        fcmSent,
        fcmSentAt: fcmSent ? new Date() : null,
        fcmError: error || null,
      },
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }

  async getUsersByRole(role: string, hasValidToken: boolean = true) {
    const where: any = { role };
    if (hasValidToken) {
      where.fcmToken = { not: null };
    }

    return this.prisma.user.findMany({
      where,
      select: { id: true, fcmToken: true },
    });
  }
}
```

#### 2.4 إنشاء Service

**ملف:** `src/modules/notifications/service/NotificationService.ts`
```typescript
export class NotificationService implements INotificationService {
  constructor(
    private readonly repository: INotificationRepository,
    private readonly firebaseService: IFirebaseService,
    private readonly userRepository: IUserRepository
  ) {}

  async createAndSend(data: ICreateNotificationData): Promise<ISendNotificationResult> {
    try {
      // 1. إنشاء الإشعار في قاعدة البيانات
      const notification = await this.repository.create(data);

      // 2. إرسال عبر Firebase
      const user = await this.userRepository.findById(data.userId);
      if (!user?.fcmToken) {
        logger.warn(`User ${data.userId} has no FCM token`);
        return {
          notificationId: notification.id,
          fcmSent: false,
          error: 'No FCM token',
        };
      }

      try {
        const fcmMessageId = await this.firebaseService.sendNotification(
          user.fcmToken,
          notification
        );

        // 3. حفظ حالة الإرسال
        await this.repository.updateFCMStatus(notification.id, true, fcmMessageId);

        logger.info(`Notification sent: ${notification.id} to user ${data.userId}`);

        return {
          notificationId: notification.id,
          fcmSent: true,
          fcmMessageId,
        };
      } catch (error) {
        // حفظ الخطأ للمحاولة لاحقاً
        await this.repository.updateFCMStatus(
          notification.id,
          false,
          undefined,
          (error as Error).message
        );

        logger.error(`FCM send failed: ${(error as Error).message}`);

        return {
          notificationId: notification.id,
          fcmSent: false,
          error: (error as Error).message,
        };
      }
    } catch (error) {
      logger.error(`Failed to create and send notification: ${(error as Error).message}`);
      throw error;
    }
  }

  async sendToRole(role: string, notification: Omit<ICreateNotificationData, 'userId'>): Promise<{
    totalSent: number;
    successCount: number;
    failedCount: number;
    failedUsers: string[];
  }> {
    const users = await this.repository.getUsersByRole(role);
    const results = {
      totalSent: users.length,
      successCount: 0,
      failedCount: 0,
      failedUsers: [] as string[],
    };

    for (const user of users) {
      try {
        const result = await this.createAndSend({
          ...notification,
          userId: user.id,
        });

        if (result.fcmSent) {
          results.successCount++;
        } else {
          results.failedCount++;
          results.failedUsers.push(user.id);
        }
      } catch (error) {
        results.failedCount++;
        results.failedUsers.push(user.id);
      }
    }

    return results;
  }

  async getUserNotifications(userId: string, options?: {
    page?: number;
    limit?: number;
    isRead?: boolean;
    type?: string;
  }): Promise<{ notifications: INotification[]; total: number; unreadCount: number }> {
    const { notifications, total } = await this.repository.findByUser(userId, options);
    const unreadCount = await this.repository.getUnreadCount(userId);

    return { notifications, total, unreadCount };
  }

  async registerFCMToken(userId: string, fcmToken: string, deviceId: string): Promise<void> {
    await this.userRepository.update(userId, {
      fcmToken,
      deviceId,
    });

    logger.info(`FCM token registered: user=${userId}, deviceId=${deviceId}`);
  }

  // ... other methods
}
```

#### 2.5 إنشاء Firebase Service

**ملف:** `src/shared/services/firebase/FirebaseNotificationService.ts`
```typescript
export class FirebaseNotificationService implements IFirebaseService {
  constructor() {
    this.messaging = getFirebaseMessaging();
  }

  async sendNotification(fcmToken: string, notification: INotification): Promise<string> {
    try {
      const messageId = await this.messaging.send({
        token: fcmToken,
        notification: {
          title: notification.title,
          body: notification.body,
        },
        data: notification.data ?
          Object.entries(notification.data).reduce((acc, [key, value]) => ({
            ...acc,
            [key]: String(value),
          }), {}) : {},
        android: {
          priority: 'high',
          ttl: env.notification.ttl,
          notification: {
            sound: 'default',
            clickAction: `NOTIFICATION_${notification.type}`,
          },
        },
        apns: {
          payload: {
            aps: {
              alert: {
                title: notification.title,
                body: notification.body,
              },
              sound: 'default',
              badge: 1,
            },
          },
        },
      });

      logger.info(`Firebase message sent: ${messageId}`);
      return messageId;
    } catch (error) {
      logger.error(`Firebase send failed: ${(error as Error).message}`);
      throw error;
    }
  }

  async sendMulticast(fcmTokens: string[], notification: INotification): Promise<any> {
    // لإرسال لعدة أجهزة
  }
}
```

---

### **Phase 3: Create Controller & Routes (ساعة واحدة)**

#### 3.1 إنشاء Controller

**ملف:** `src/modules/notifications/controller/NotificationController.ts`
```typescript
export class NotificationController {
  constructor(private readonly service: INotificationService) {}

  getNotifications = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const validation = queryNotificationsSchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(validation.error.errors);
      }

      const result = await this.service.getUserNotifications(userId, validation.data);
      res.json({
        success: true,
        data: result.notifications,
        pagination: {
          ...validation.data,
          total: result.total,
          totalPages: Math.ceil(result.total / (validation.data.limit || 20)),
        },
        unreadCount: result.unreadCount,
      });
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const notification = await this.service.markAsRead(id);
      res.json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  // ... other methods
}
```

#### 3.2 إنشاء Routes

**ملف:** `src/modules/notifications/routes/notificationRoutes.ts`
```typescript
export function createNotificationRoutes(
  controller: NotificationController,
  adminController?: AdminNotificationController
): Router {
  const router = Router();

  // Auth required
  router.use(authMiddleware);

  // User routes
  router.get('/', controller.getNotifications);
  router.get('/:id', controller.getNotification);
  router.put('/:id/read', controller.markAsRead);
  router.put('/read-all', controller.markAllAsRead);
  router.delete('/:id', controller.deleteNotification);
  router.delete('/delete-all', controller.deleteAllRead);

  // Admin routes
  if (adminController) {
    router.post('/send-manual', adminOnly, adminController.sendManual);
    router.post('/send-role', adminOnly, adminController.sendToRole);
    router.get('/admin/stats', adminOnly, adminController.getStats);
  }

  return router;
}
```

---

### **Phase 4: Auto-Triggers Integration (ساعتين)**

#### 4.1 إنشاء Event System

**ملف:** `src/modules/notifications/events/NotificationTriggers.ts`
```typescript
export class NotificationTriggers {
  constructor(private readonly notificationService: INotificationService) {}

  // عند إكمال بيع
  async onSaleCompleted(sale: Sale, seller: User) {
    await this.notificationService.createAndSend({
      userId: seller.id,
      type: 'SALE_COMPLETED',
      title: 'بيع جديد',
      body: `تم تسجيل بيع برقم ${sale.invoiceNumber}`,
      data: {
        saleId: sale.id,
        amount: sale.total.toString(),
        invoiceNumber: sale.invoiceNumber,
      },
    });
  }

  // عند إسناد مهمة
  async onTaskAssigned(task: Task, assignedUser: User) {
    await this.notificationService.createAndSend({
      userId: assignedUser.id,
      type: 'TASK_ASSIGNED',
      title: 'مهمة جديدة',
      body: task.description,
      data: {
        taskId: task.id,
        priority: task.priority,
      },
    });
  }

  // عند انخفاض المخزون
  async onStockLow(product: Product, currentStock: number) {
    // إرسال إلى admin و supervisors
    await this.notificationService.sendToRole('ADMIN', {
      type: 'STOCK_LOW',
      title: 'تحذير: المخزون قليل',
      body: `المنتج "${product.name}" الكمية المتبقية: ${currentStock}`,
      data: {
        productId: product.id,
        currentStock: currentStock.toString(),
        minStock: product.minStock.toString(),
      },
    });
  }

  // ... more triggers
}
```

#### 4.2 ربط الـ Triggers في الـ Services

**مثال في Sales Module:**
```typescript
export class SalesService {
  constructor(
    private readonly saleRepository: ISaleRepository,
    private readonly notificationTriggers: NotificationTriggers  // inject
  ) {}

  async completeSale(saleData: ICreateSaleData): Promise<ISale> {
    const sale = await this.saleRepository.create(saleData);

    // إرسال إشعار تلقائي
    const seller = await this.userRepository.findById(saleData.sellerId);
    await this.notificationTriggers.onSaleCompleted(sale, seller!);

    return sale;
  }
}
```

---

### **Phase 5: Auth Integration (نصف ساعة)**

#### 5.1 تحديث AuthController

```typescript
export class AuthController {
  // ... existing methods

  registerDevice = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = registerDeviceSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(validation.error.errors);
      }

      const userId = req.user!.userId;
      await this.notificationService.registerFCMToken(
        userId,
        validation.data.fcmToken,
        validation.data.deviceId
      );

      res.json({
        success: true,
        data: {
          message: 'تم تسجيل الجهاز بنجاح',
          fcmToken: validation.data.fcmToken,
          deviceId: validation.data.deviceId,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
```

---

## 📊 التقديرات والجدول الزمني

### المراحل والوقت المقدر:

| المرحلة | المهام | الوقت | التاريخ المتوقع |
|--------|--------|-------|-----------------|
| Phase 1 | Firebase Setup | 1 ساعة | 27/03 (صباح) |
| Phase 2 | Notifications Module | 3 ساعات | 27/03 (ظهيرة) |
| Phase 3 | Controller & Routes | 1 ساعة | 27/03 (عصر) |
| Phase 4 | Auto Triggers | 2 ساعة | 28/03 (صباح) |
| Phase 5 | Auth Integration | 0.5 ساعة | 28/03 (قبل الظهر) |
| Testing | اختبار شامل | 2 ساعة | 28/03 (بعد الظهر) |
| **المجموع** | | **9.5 ساعات** | |

---

## 📝 ملخص الملفات المطلوبة

### New Files (المشروع الجديد):
```
src/modules/notifications/
├── controller/NotificationController.ts (150 سطر)
├── service/NotificationService.ts (300 سطر)
├── repository/NotificationRepository.ts (250 سطر)
├── dto/notification.dto.ts (100 سطر)
├── interfaces/INotification.ts (80 سطر)
├── interfaces/INotificationService.ts (70 سطر)
├── interfaces/INotificationRepository.ts (60 سطر)
├── routes/notificationRoutes.ts (60 سطر)
├── events/NotificationTriggers.ts (200 سطر)
└── index.ts (20 سطر)

src/shared/services/firebase/
├── FirebaseAdmin.ts (50 سطر)
├── FirebaseNotificationService.ts (150 سطر)
└── index.ts (20 سطر)
```

### Files to Modify (الملفات المعدلة):
```
.env → إضافة متغيرات Firebase (3 أسطر)
package.json → إضافة firebase-admin (1 سطر)
src/app.ts → تسجيل module و routes (10 سطور)
src/modules/auth/routes/authRoutes.ts → إضافة registerDevice route (1 سطر)
src/modules/sales/service/SalesService.ts → ربط triggers (5 أسطور)
src/modules/tasks/service/TaskService.ts → ربط triggers (5 أسطور)
src/modules/stock-management/service/StockService.ts → ربط triggers (5 أسطور)
```

---

## 🎯 النتائج المتوقعة

### بعد الإنجاز:
✅ نظام إشعارات كامل يعمل عبر Firebase
✅ إرسال إشعارات تلقائية عند العمليات المهمة
✅ واجهة لإدارة الإشعارات (قراءة، حذف، إلخ)
✅ تتبع حالة الإرسال والأخطاء
✅ إحصائيات الإشعارات للإداريين
✅ دعم إرسال يدوي للإدارة

---

## ⚠️ نقاط مهمة

1. **Firebase Configuration:**
   - يجب الحصول على Private Key من Firebase Console
   - Project ID و Client Email مطلوبة
   - تفعيل Firebase Messaging في Console

2. **Testing:**
   - اختبار مع أجهزة حقيقية
   - التحقق من privacy settings في Google Play و App Store

3. **Scalability:**
   - Firebase يدعم ملايين الأجهزة
   - يمكن تحسين الأداء باستخدام task queues (Bull, BullMQ)

4. **Error Handling:**
   - تخزين الأخطاء للمحاولة لاحقاً
   - Retry logic للإرسالات الفاشلة

5. **Analytics:**
   - تتبع FCM delivery rates
   - قياس مدى فعالية الإشعارات

---

**تم إعداد الخطة بواسطة:** Backend Team
**آخر تحديث:** 27/03/2026
**الحالة:** جاهز للتنفيذ 🚀
