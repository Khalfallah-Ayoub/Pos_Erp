# 📱 الخطوة النهائية: الوصول البعيد للـ Admin من خارج المحل

**التاريخ:** 26/03/2026
**الحالة:** تصميم وتخطيط بدء التنفيذ (مبسط)
**الأولوية:** عالية جداً ⚠️
**ملاحظة:** نسخة محل الجزائر - بدون تشفير متقدم

---

## 📋 جدول المحتويات
1. [نظرة عامة على المشكلة](#نظرة-عامة-على-المشكلة)
2. [المراحل الثلاث المبسطة](#المراحل-الثلاث-المبسطة)
3. [المرحلة 1: JWT + Refresh Token + Audit](#المرحلة-1-jwt--refresh-token--audit)
4. [المرحلة 2: Cloudflare Tunnel](#المرحلة-2-cloudflare-tunnel)
5. [المرحلة 3: Firebase Notifications](#المرحلة-3-firebase-notifications)
6. [التغييرات على الكود](#التغييرات-على-الكود)
7. [خطة التنفيذ](#خطة-التنفيذ)

---

## 🎯 نظرة عامة على المشكلة

### الوضع الحالي ❌
```
┌─────────────────┐
│   محل المتجر    │
│  localhost:3000 │  ← يعمل محلياً فقط
└─────────────────┘
```

- السيرفر يعمل على **localhost:3000** فقط
- يمكن الوصول من داخل المحل فقط
- Admin خارج المحل **لا يستطيع الوصول**
- لا يوجد تشفير للبيانات أثناء الإرسال

### الحل المطلوب ✅
```
┌─────────────────────────────────────────────────┐
│           Admin خارج المحل                       │
│      (هاتف ذكي أو لابتوب)                       │
│    https://admin.howchat.cloud                  │
└────────────────────┬────────────────────────────┘
                     │ (HTTPS مشفر)
                     ▼
            ┌─────────────────┐
            │   CLOUDFLARE    │
            │   Tunnel/Edge   │
            │   (آمن مئة %)   │
            └────────┬────────┘
                     │
                     ▼
            ┌─────────────────┐
            │  محل المتجر     │
            │  localhost:3000 │
            │  (داخل الشبكة)  │
            └────────┬────────┘
                     │
                     ▼
            ┌─────────────────┐
            │  PostgreSQL DB  │
            │   (محمية)       │
            └─────────────────┘

Firebase إشعارات
─────────────────
المسؤول عن التوصيل يتقبل مهمة delivery
  ↓
Firebase يرسل notification لهاتفه
  ↓
تطبيق الموبايل يعرض التنبيه
  ↓
يقبل/يرفض المهمة
```

---

## 🏔️ المراحل الثلاث المبسطة

### Phase 1: JWT + Refresh Token + Audit (يوم واحد)
**المدة:** يوم
**الأولوية:** 🔴 حرجة

```
✅ JWT Token (موجود - بدون تغيير)
✅ Refresh Token (إضافة بسيطة - يدوم طويل)
✅ Audit Logging (تسجيل العمليات فقط)
❌ RBAC معقد (غير مطلوب)
❌ Rate limiting صارم (غير مطلوب)
❌ Database encryption (غير مطلوب)
```

### Phase 2: Cloudflare Tunnel (يوم واحد)
**المدة:** يوم
**الأولوية:** 🔴 حرجة

```
✅ cloudflared CLI
✅ Tunnel واحد
✅ DNS routing
✅ SSL/TLS تلقائي
```

### Phase 3: Firebase Notifications (يوم واحد)
**المدة:** يوم
**الأولوية:** 🟠 مهمة

```
✅ Firebase setup
✅ FCM integration
✅ Notification endpoints
✅ Mobile app تطبيق
```

---

---

## 🔐 المرحلة 1: JWT + Refresh Token + Audit Logging

### 1.1 الحالة الموجودة حالياً

```typescript
// ✅ موجود بالفعل - لا نغيره
const token = jwt.sign(
  { userId, role },
  JWT_SECRET,
  { expiresIn: '24h' }  // ← موجود
);
```

### 1.2 ما سنضيفه (بسيط جداً)

#### أ. Refresh Token (إضافة بسيطة)

```typescript
// src/modules/auth/service/AuthService.ts

export class AuthService {
  async login(username: string, password: string) {
    // التحقق من بيانات المستخدم (موجود)
    const user = await this.repository.findByUsername(username);
    if (!user || !await bcrypt.compare(password, user.password)) {
      throw new Error('Invalid credentials');
    }

    // ✅ JWT Token الحالي (بدون تغيير)
    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // ✨ جديد: Refresh Token (يدوم طويل)
    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }  // 30 يوم
    );

    // احفظ refresh token في DB
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }
    });

    // تسجيل في Audit Log
    await this.auditService.log({
      userId: user.id,
      action: 'LOGIN_SUCCESS',
      timestamp: new Date(),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      }
    };
  }

  // Endpoint جديد: تحديث التوكن
  async refreshAccessToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

      // تحقق من الـ token في DB
      const stored = await prisma.refreshToken.findUnique({
        where: { token: refreshToken }
      });

      if (!stored || new Date() > stored.expiresAt) {
        throw new Error('Invalid or expired refresh token');
      }

      // أنشئ access token جديد
      const newAccessToken = jwt.sign(
        { userId: decoded.userId, role: decoded.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      return { accessToken: newAccessToken };
    } catch (error) {
      await this.auditService.log({
        userId: 'UNKNOWN',
        action: 'LOGIN_FAILED',
        error: 'Invalid refresh token',
        timestamp: new Date(),
      });
      throw error;
    }
  }
}
```

#### ب. Audit Logging (سجل العمليات)

```typescript
// src/modules/audit/AuditService.ts

export class AuditService {
  constructor(private prisma: PrismaClient) {}

  async log(action: {
    userId: string;
    action: string;        // 'LOGIN_SUCCESS', 'CREATE_SALE', etc
    resource?: string;     // 'sales', 'customers', etc
    resourceId?: string;   // معرف السجل
    changes?: any;
    error?: string;
    timestamp: Date;
  }) {
    await this.prisma.auditLog.create({
      data: {
        userId: action.userId,
        action: action.action,
        resource: action.resource || 'AUTH',
        resourceId: action.resourceId,
        changes: action.changes ? JSON.stringify(action.changes) : null,
        errorMessage: action.error,
        timestamp: action.timestamp,
      }
    });
  }

  // الحصول على سجل العمليات
  async getAuditTrail(userId?: string, limit = 100) {
    return this.prisma.auditLog.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  }
}
```

#### ج. Middleware بسيط للتسجيل

```typescript
// src/middleware/auditMiddleware.ts

export const auditMiddleware = (auditService: AuditService) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // احفظ الـ response الأصلي
    const originalSend = res.send;

    res.send = async function(data) {
      const success = res.statusCode >= 200 && res.statusCode < 300;

      // سجل العمليات المهمة فقط
      if (req.user && isImportantAction(req.path, req.method)) {
        await auditService.log({
          userId: req.user.id,
          action: `${req.method}_${req.path}`,
          resource: extractResource(req.path),
          resourceId: req.params.id,
          error: success ? undefined : data.error?.message,
          timestamp: new Date(),
        });
      }

      return originalSend.call(this, data);
    };

    next();
  };
};

// الدوال المساعدة
function isImportantAction(path: string, method: string): boolean {
  if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
    // سجل جميع التعديلات
    return true;
  }
  // للـ GET - سجل فقط admin endpoints
  return path.includes('/admin/');
}

function extractResource(path: string): string {
  const parts = path.split('/');
  return parts[2] || 'unknown';  // /api/sales → 'sales'
}
```

#### د. Endpoints للتوكن والـ Audit

```typescript
// src/modules/auth/routes/authRoutes.ts

export function createAuthRoutes(controller: AuthController): Router {
  const router = Router();

  // موجود بالفعل
  router.post('/login', controller.login);
  router.post('/logout', controller.logout);

  // جديد: تحديث التوكن
  router.post('/refresh-token', controller.refreshAccessToken);

  // جديد: الحصول على سجل الأنشطة
  router.get('/audit-log', authMiddleware, requireAdmin, controller.getAuditLog);

  return router;
}

// في Controller
export class AuthController {
  async refreshAccessToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: 'Refresh token is required'
        });
      }

      const result = await this.service.refreshAccessToken(refreshToken);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        error: 'Invalid refresh token'
      });
    }
  }

  async getAuditLog(req: Request, res: Response) {
    try {
      const { userId, limit = 100 } = req.query;

      const logs = await this.auditService.getAuditTrail(
        userId as string,
        parseInt(limit as string)
      );

      res.json({
        success: true,
        data: logs
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch audit logs'
      });
    }
  }
}
```

---

## 🌍 المرحلة 2: Cloudflare Tunnel

### 2.1 لماذا Cloudflare؟

| الميزة | الفائدة |
|-------|--------|
| **مجاني** 💰 | لا تكاليف إضافية |
| **آمن** 🔐 | تشفير end-to-end تلقائي |
| **سهل** 🎯 | تثبيت بسيط بـ CLI واحد |
| **عالمي** 🌐 | CDN سريع في كل مكان |
| **موثوق** ⚡ | 99.9% uptime |
| **DNS** 📡 | يدير DNS الخاص بك |

### 2.2 خادم Cloudflare الحالي

```
Status: ✅ متاح للاستخدام
- أنت تملك domain على Cloudflare
- DNS يعمل بكفاءة
```

### 2.3 الإعداد الخطوة بخطوة

#### الخطوة 1️⃣: تثبيت Cloudflare Tunnel

```bash
# 1. على جهاز محل المتجر (Linux)
curl -L --output cloudflared.tgz https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.tgz
tar -xzf cloudflared.tgz
sudo cp cloudflared /usr/local/bin/

# 2. تحقق من التثبيت
cloudflared --version

# 3. تسجيل الدخول لـ Cloudflare
cloudflared tunnel login
# سيفتح متصفح - وافق على الترخيص
# سيحفظ token في ~/.cloudflared/cert.pem
```

#### الخطوة 2️⃣: إنشاء Tunnel

```bash
# 1. إنشاء tunnel جديد
cloudflared tunnel create howchat-server

# سينتج:
# Tunnel ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
# Credentials file: /home/user/.cloudflared/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.json

# 2. احفظ الـ Tunnel ID
# سذكره في الخطوات التالية

# 3. يمكنك سرد جميع الـ tunnels
cloudflared tunnel list
```

#### الخطوة 3️⃣: ملف الإعداد

```bash
# 1. أنشئ ملف config في ~/.cloudflared/config.yml

# ~/.cloudflared/config.yml
tunnel: howchat-server
credentials-file: /home/user/.cloudflared/[TUNNEL_ID].json

ingress:
  # Admin Dashboard من خارج المحل
  - hostname: admin.howchat.com
    service: http://localhost:3000
    originRequest:
      httpHostHeader: localhost:3000

  # API endpoints
  - hostname: api.howchat.com
    service: http://localhost:3000
    originRequest:
      httpHostHeader: localhost:3000

  # Mobile App API
  - hostname: mobile-api.howchat.com
    service: http://localhost:3000
    originRequest:
      httpHostHeader: localhost:3000

  # Fallback (catch-all)
  - service: http_status:404
```

#### الخطوة 4️⃣: DNS Configuration

```bash
# 1. قم بـ route للـ hostnames
cloudflared tunnel route dns howchat-server admin.howchat.com
cloudflared tunnel route dns howchat-server api.howchat.com
cloudflared tunnel route dns howchat-server mobile-api.howchat.com

# Output مثال:
# Added route for admin.howchat.com
# Added route for api.howchat.com
# Added route for mobile-api.howchat.com

# 2. تحقق من DNS في Cloudflare Dashboard
# يجب أن ترى CNAME جديد يشير لـ tunnel
```

#### الخطوة 5️⃣: تشغيل الـ Tunnel

```bash
# 1. ابدأ الـ tunnel
cloudflared tunnel run howchat-server

# يجب أن ترى:
# 2026-03-26T10:30:45Z inf |  |  Starting tunnel...
# 2026-03-26T10:30:45Z inf |  |  Tunnel ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
# 2026-03-26T10:30:45Z inf |  |  Applying profile from config file
# 2026-03-26T10:30:48Z inf |  tunnel |  Connected to 3 edge location
# 2026-03-26T10:30:48Z inf |  ingress |  Reconciled ingress rules

# 2. اتركه يعمل (لا تغلق النافذة!)
```

#### الخطوة 6️⃣: تشغيل كـ Service (Systemd)

```bash
# لا تشغل يدوياً في كل مرة - اجعله service

# 1. أنشئ service file
sudo nano /etc/systemd/system/cloudflared.service

# اكتب:
[Unit]
Description=Cloudflare Tunnel
After=network.target

[Service]
Type=simple
User=[YOUR_USER]
ExecStart=/usr/local/bin/cloudflared tunnel run howchat-server
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target

# 2. فعّل الـ service
sudo systemctl daemon-reload
sudo systemctl enable cloudflared
sudo systemctl start cloudflared

# 3. تحقق از الحالة
sudo systemctl status cloudflared

# 4. عرض اللوجات
sudo journalctl -u cloudflared -f
```

### 2.4 اختبار الاتصال

```bash
# من جهاز بعيد (سيارتك، بيتك، etc):

# 1. اختبر API
curl https://api.howchat.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'

# يجب تحصل 200 أو 401 (أي response = نجاح)

# 2. من المتصفح
# اذهب لـ https://admin.howchat.com
# يجب ترى Dashboard

# 3. للموبايل
# استخدم https://api.howchat.com في التطبيق
```

---

## 🔔 المرحلة 3: Firebase Notifications

### 3.1 إعداد Firebase

#### الخطوة 1️⃣: إنشاء Firebase Project

```bash
# 1. اذهب لـ https://console.firebase.google.com
# 2. انقر "Create Project"
# 3. أدخل اسم المشروع: "Howchat-Delivery"
# 4. اختر Region: "الشرق الأوسط" أو "أوروبا"
```

#### الخطوة 2️⃣: إعداد FCM (Firebase Cloud Messaging)

```bash
# 1. في Firebase Console:
# - اذهب لـ Build > Cloud Messaging
# - انقر "Android App Setup"

# 2. حمل google-services.json
# ضعه في: android_app/app/google-services.json

# 3. احصل على Server API Key
# Project Settings > Cloud Messaging
# نسخ "Server API Key"
# احفظه في .env:
FIREBASE_SERVER_KEY=AIza...
```

### 3.2 تطبيق Delivery Person (موبايل)

```typescript
// src/modules/notifications/DeliveryNotificationService.ts

export class DeliveryNotificationService {
  constructor(
    private readonly firebase: admin.app.App,
    private readonly repository: TaskRepository
  ) {}

  /**
   * إرسال تنبيه delivery task جديدة
   */
  async notifyNewDelivery(
    deliveryPersonId: string,
    taskId: string,
    taskData: {
      title: string;
      customerName: string;
      address: string;
      phone: string;
    }
  ) {
    // 1. احصل على FCM token للـ delivery person
    const deliveryPerson = await prisma.user.findUnique({
      where: { id: deliveryPersonId },
      select: { fcmToken: true },
    });

    if (!deliveryPerson?.fcmToken) {
      console.log(`No FCM token for delivery person ${deliveryPersonId}`);
      return;
    }

    // 2. أرسل notification
    const message = {
      notification: {
        title: '📦 مهمة توصيل جديدة',
        body: `عملية عند ${taskData.customerName}`,
      },
      data: {
        taskId,
        type: 'DELIVERY_TASK',
        customerName: taskData.customerName,
        address: taskData.address,
        phone: taskData.phone,
        action: 'OPEN_TASK',
      },
      token: deliveryPerson.fcmToken,
    };

    try {
      const response = await this.firebase
        .messaging()
        .send(message);

      console.log(`✅ Notification sent: ${response}`);

      // 3. احفظ في DB (audit log)
      await prisma.notification.create({
        data: {
          userId: deliveryPersonId,
          type: 'DELIVERY_TASK',
          title: message.notification.title,
          body: message.notification.body,
          data: JSON.stringify(message.data),
          sentAt: new Date(),
          readAt: null,
        }
      });
    } catch (error) {
      console.error(`❌ Failed to send notification:`, error);
      throw error;
    }
  }

  /**
   * إرسال تنبيهات جماعية (لعدة delivery persons)
   */
  async notifyMultipleDeliveryPersons(
    deliveryPersonIds: string[],
    taskData: any
  ) {
    const promises = deliveryPersonIds.map(id =>
      this.notifyNewDelivery(id, taskData.id, taskData)
    );

    const results = await Promise.allSettled(promises);

    return {
      successful: results.filter(r => r.status === 'fulfilled').length,
      failed: results.filter(r => r.status === 'rejected').length,
    };
  }

  /**
   * إرسال تنبيه للـ Admin عندما delivery person يقبل/يرفض
   */
  async notifyAdminOfTaskResponse(
    taskId: string,
    deliveryPersonId: string,
    response: 'ACCEPTED' | 'REJECTED'
  ) {
    // احصل على admin users
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: { fcmToken: true, id: true },
    });

    for (const admin of admins) {
      if (!admin.fcmToken) continue;

      const status = response === 'ACCEPTED' ? '✅ قَبِل' : '❌ رفض';

      await this.firebase.messaging().send({
        notification: {
          title: '🔔 تحديث مهمة توصيل',
          body: `${status} المسؤول عن التوصيل المهمة`,
        },
        data: {
          taskId,
          deliveryPersonId,
          response,
          type: 'TASK_RESPONSE',
        },
        token: admin.fcmToken,
      });
    }
  }

  /**
   * الحصول على notifications غير المقروءة
   */
  async getUnreadNotifications(userId: string) {
    return prisma.notification.findMany({
      where: {
        userId,
        readAt: null,
      },
      orderBy: { sentAt: 'desc' },
      take: 50,
    });
  }

  /**
   * تحديد notification كمقروء
   */
  async markAsRead(notificationId: string) {
    return prisma.notification.update({
      where: { id: notificationId },
      data: { readAt: new Date() },
    });
  }
}
```

### 3.3 Endpoints للإشعارات

```typescript
// src/modules/notifications/controller/NotificationController.ts

export class NotificationController {
  constructor(private readonly service: DeliveryNotificationService) {}

  /**
   * GET /api/notifications/unread
   * الحصول على الإشعارات غير المقروءة
   */
  getUnread = async (req: Request, res: Response) => {
    try {
      const notifications = await this.service.getUnreadNotifications(
        req.user!.id
      );

      res.json({
        success: true,
        data: {
          notifications,
          unreadCount: notifications.length,
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  /**
   * PATCH /api/notifications/:id/read
   * تحديد notification كمقروء
   */
  markAsRead = async (req: Request, res: Response) => {
    try {
      const notification = await this.service.markAsRead(req.params.id);

      res.json({
        success: true,
        data: notification,
      });
    } catch (error) {
      res.status(404).json({ success: false, error: 'Not found' });
    }
  };

  /**
   * POST /api/notifications/register-fcm
   * تسجيل FCM Token من التطبيق
   */
  registerFcmToken = async (req: Request, res: Response) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({
          success: false,
          error: 'FCM token is required'
        });
      }

      // احفظ الـ token في DB
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { fcmToken: token },
      });

      res.json({
        success: true,
        message: 'FCM token registered successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  /**
   * POST /api/tasks/:id/accept
   * قبول مهمة توصيل
   */
  acceptDeliveryTask = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // تحديث الـ task
      const task = await prisma.task.update({
        where: { id },
        data: {
          status: 'ACCEPTED',
          assignedTo: req.user!.id,
          acceptedAt: new Date(),
        },
      });

      // إشعار الـ Admin
      await this.service.notifyAdminOfTaskResponse(
        id,
        req.user!.id,
        'ACCEPTED'
      );

      res.json({
        success: true,
        data: task,
        message: 'Task accepted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  /**
   * POST /api/tasks/:id/reject
   * رفض مهمة توصيل
   */
  rejectDeliveryTask = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      // تحديث الـ task
      await prisma.task.update({
        where: { id },
        data: {
          status: 'REJECTED',
          rejectionReason: reason,
          rejectedAt: new Date(),
        },
      });

      // إشعار الـ Admin
      await this.service.notifyAdminOfTaskResponse(
        id,
        req.user!.id,
        'REJECTED'
      );

      res.json({
        success: true,
        message: 'Task rejected successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };
}
```

---

## 📝 التغييرات على الكود - ملخص

### ما الذي يتغير؟
```
✅ موجود ومحافظ عليه:
  - Username + Password authentication
  - JWT Token (نفس الصيغة الحالية)
  - كل الـ endpoints الموجودة

✨ الجديد فقط:
  - Refresh Token table
  - Audit Log table
  - 3 endpoints جديدة
  - 2 service جديد

❌ لا يتغير أبداً:
  - Database encryption
  - RBAC معقد
  - Rate limiting صارم
```

### الملفات الجديدة التي نضيفها:

```typescript
// 1. src/modules/auth/ (تعديل بسيط)
AuthService.ts          // إضافة refresh token method
authRoutes.ts           // إضافة POST /refresh-token

// 2. src/modules/audit/ (جديد تماماً)
AuditService.ts         // تسجيل العمليات
AuditController.ts      // GET endpoints
auditRoutes.ts          // طريق الـ audit

// 3. src/middleware/ (جديد)
auditMiddleware.ts      // middleware لـ logging تلقائي

// 4. src/config/ (جديد)
firebase.config.ts      // Firebase setup

// 5. src/modules/notifications/ (معدل)
DeliveryNotificationService.ts
NotificationController.ts
notificationRoutes.ts
```

---

## 📱 Endpoints الجديدة فقط

### Group 1: Auth Enhancement
```
POST   /api/auth/refresh-token      → تحديث access token
GET    /api/auth/audit-log          → سجل الأنشطة
```

### Group 2: Notifications
```
GET    /api/notifications           → الإشعارات غير المقروءة
PATCH  /api/notifications/:id/read  → تحديد كمقروء
POST   /api/notifications/register-fcm → تسجيل FCM Token
POST   /api/tasks/:id/accept        → قبول مهمة توصيل
POST   /api/tasks/:id/reject        → رفض مهمة توصيل
```

### ملاحظة:
كل الـ endpoints الأخرى الموجودة تستمر بدون تغيير ✅

---

---

## ⚙️ الإعدادات التقنية - ملخص سريع

### 1. Update .env

```bash
# .env - إضافات فقط

# ========== CLOUDFLARE ==========
CLOUDFLARE_TUNNEL_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# ========== FIREBASE ==========
FIREBASE_PROJECT_ID=howchat-delivery
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@project.iam.gserviceaccount.com

# الباقي لا يتغير
JWT_SECRET=existing-key
DATABASE_URL=existing-url
PORT=3000
```

### 2. Database Schema Updates

```sql
-- Tables جديدة فقط (إضافة - لا حذف)

-- Refresh Tokens
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Audit Logs (تسجيل العمليات)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  action VARCHAR(100) NOT NULL,
  resource VARCHAR(50),
  resource_id VARCHAR(50),
  changes TEXT,
  error_message TEXT,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Indexes للأداء
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
```

### 3. Prisma Schema Updates

```prisma
// prisma/schema.prisma

model RefreshToken {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@map("refresh_tokens")
}

model AuditLog {
  id             String   @id @default(cuid())
  userId         String   // بدون foreign key (ممكن يكون deleted user)
  action         String
  resource       String?
  resourceId     String?
  changes        String?
  errorMessage   String?
  timestamp      DateTime @default(now())

  @@map("audit_logs")
}

model User {
  // ... existing fields ...

  refreshTokens RefreshToken[]
}
```

### 2. Directory Structure (إضافات فقط)

```
server/src/
├── modules/
│   ├── auth/
│   │   ├── service/
│   │   │   └── AuthService.ts      ← أضف refresh token logic
│   │   └── routes/
│   │       └── authRoutes.ts       ← أضف POST /refresh-token
│   │
│   ├── audit/                      ← مجلد جديد
│   │   ├── AuditService.ts
│   │   ├── controller/
│   │   │   └── AuditController.ts
│   │   ├── routes/
│   │   │   └── auditRoutes.ts
│   │   └── index.ts
│   │
│   └── notifications/
│       ├── service/
│       │   └── DeliveryNotificationService.ts
│       ├── controller/
│       │   └── NotificationController.ts
│       ├── routes/
│       │   └── notificationRoutes.ts
│       └── index.ts
│
├── middleware/
│   └── auditMiddleware.ts          ← جديد
│
└── config/
    └── firebase.config.ts          ← جديد
```

---

## 🚀 خطة التنفيذ (3 أيام)

### اليوم الأول: JWT + Refresh + Audit ⏱️
```
الصباح:
  ✅ إضافة refresh token table
  ✅ Prisma migration

المساء:
  ✅ تطوير AuthService (refresh token logic)
  ✅ تطوير AuditService (audit logging)
  ✅ إضافة Endpoints (POST /auth/refresh-token, GET /auth/audit-log)
```

### اليوم الثاني: Cloudflare Tunnel ⏱️
```
الصباح:
  ✅ تثبيت cloudflared
  ✅ إنشاء tunnel
  ✅ إعداد DNS routing

المساء:
  ✅ إعداد systemd service
  ✅ اختبار من جهاز بعيد
  ✅ التحقق من SSL
```

### اليوم الثالث: Firebase ⏱️
```
الصباح:
  ✅ إعداد Firebase project
  ✅ تحميل google-services.json

المساء:
  ✅ تطوير Notification service
  ✅ إضافة notification endpoints
  ✅ Mobile app testing
```

---

## ✅ Checklist قبل الإنطلاق

### اليوم الأول: JWT + Audit ✓
- [ ] إنشاء refresh_tokens table
- [ ] إنشاء audit_logs table
- [ ] Prisma migration + generate
- [ ] تحديث AuthService (refresh token logic)
- [ ] تطوير AuditService
- [ ] إضافة auditMiddleware
- [ ] POST /auth/refresh-token endpoint
- [ ] GET /auth/audit-log endpoint
- [ ] اختبار التوكن الجديد

### اليوم الثاني: Cloudflare ✓
- [ ] تثبيت cloudflared
- [ ] cloudflared tunnel login
- [ ] cloudflared tunnel create howchat-server
- [ ] إعداد ~/.cloudflared/config.yml
- [ ] cloudflared tunnel route dns
- [ ] تشغيل tunnel
- [ ] اختبار من جهاز بعيد
- [ ] تحويل لـ systemd service
- [ ] التحقق من SSL

### اليوم الثالث: Firebase ✓
- [ ] إنشاء Firebase project
- [ ] تحميل google-services.json
- [ ] الحصول على Firebase Server Key
- [ ] تطوير DeliveryNotificationService
- [ ] إضافة FCM تسجيل tokens
- [ ] Notification endpoints
- [ ] اختبار الإشعارات
- [ ] تطبيق موبايل testing

---

## 📊 الملخص

| المرحلة | المدة | ما الجديد | الحالة |
|--------|------|---------|--------|
| JWT + Refresh + Audit | يوم | 3 endpoints | ⏳ قريباً |
| Cloudflare Tunnel | يوم | تسجيل دخول من أي مكان | ⏳ قريباً |
| Firebase Notifications | يوم | تنبيهات فورية | ⏳ قريباً |
| **الإجمالي** | **3 أيام** | ✅ نظام كامل | ✅ جاهز |

---

## 🎯 الهدف النهائي

بعد 3 أيام:

✅ **Admin يدخل من أي مكان:**
- Admin dashboard: https://admin.howchat.com
- API endpoints: https://api.howchat.com
- Mobile app: https://mobile-api.howchat.com

✅ **Delivery person يتلقى إشعارات:**
- مهمة جديدة → notification فورية
- قبول/رفض → Admin يعرف فوراً

✅ **كل العمليات مسجلة:**
- من دخل؟ متى؟ وماذا عمل؟
- سجل كامل في audit_logs

✅ **آمن وسريع:**
- بدون تشفير معقد
- بدون Rate limiting مزعج
- بسيط وفعال

---

## 🚀 الخطوة التالية

هل تريد أن نبدأ بـ:
1. **اليوم الأول:** JWT + Refresh Token + Audit Logging
2. **اليوم الثاني:** Cloudflare Tunnel setup
3. **اليوم الثالث:** Firebase Notifications

أم نبدأ مباشرة من Cloudflare؟
