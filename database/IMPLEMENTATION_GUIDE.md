# دليل التنفيذ للباك إند

## البنية التقنية المقترحة

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              البنية العامة                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐      │
│   │  تطبيق     │    │  تطبيق     │    │   السيرفر   │    │  تطبيق     │      │
│   │  الأدمين   │    │  الموصل    │    │   المحلي    │    │  العامل    │      │
│   │  (Mobile)  │    │  (Mobile)  │    │  (Desktop)  │    │  (Desktop) │      │
│   └──────┬─────┘    └──────┬─────┘    └──────┬──────┘    └──────┬─────┘      │
│          │                 │                  │                  │            │
│          └────────────┬────┴──────────────────┴──────────────────┘            │
│                       │                                                        │
│                       ▼                                                        │
│              ┌────────────────┐                                                │
│              │   Cloudflare   │  ◄── نفق آمن للاتصال                          │
│              │    Tunnel      │                                                │
│              └───────┬────────┘                                                │
│                      │                                                         │
│                      ▼                                                         │
│              ┌────────────────┐         ┌────────────────┐                    │
│              │   API Server   │────────▶│   PostgreSQL   │                    │
│              │   (Node.js)    │         │   Database     │                    │
│              └───────┬────────┘         └────────────────┘                    │
│                      │                                                         │
│                      ▼                                                         │
│              ┌────────────────┐                                                │
│              │    Firebase    │  ◄── إشعارات Push                             │
│              │      FCM       │                                                │
│              └────────────────┘                                                │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. إعداد المشروع

### هيكل المجلدات
```
howchat/
├── server/                    # الباك إند
│   ├── src/
│   │   ├── config/           # إعدادات (database, firebase, etc)
│   │   ├── controllers/      # Controllers
│   │   ├── services/         # Business Logic
│   │   ├── repositories/     # Database Access
│   │   ├── middleware/       # Auth, Permissions, etc
│   │   ├── routes/           # API Routes
│   │   ├── utils/            # Helpers
│   │   ├── types/            # TypeScript Types
│   │   └── index.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
│
├── desktop/                   # تطبيق سطح المكتب (Electron)
│   ├── src/
│   │   ├── main/             # Electron Main Process
│   │   ├── renderer/         # React Frontend
│   │   └── local-server/     # السيرفر المحلي للـ Offline
│   └── package.json
│
├── mobile/                    # تطبيقات الهاتف (React Native)
│   ├── src/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── services/
│   │   └── navigation/
│   └── package.json
│
└── database/
    ├── schema.prisma
    ├── schema.sql
    └── migrations/
```

---

## 2. نقاط API الأساسية

### المصادقة (Auth)
```
POST   /api/auth/login              # تسجيل الدخول
POST   /api/auth/logout             # تسجيل الخروج
POST   /api/auth/refresh            # تجديد التوكن
GET    /api/auth/me                 # بيانات المستخدم الحالي
POST   /api/auth/register-device    # تسجيل جهاز للإشعارات
```

### المستخدمين (Users)
```
GET    /api/users                   # قائمة المستخدمين
POST   /api/users                   # إنشاء مستخدم
GET    /api/users/:id               # تفاصيل مستخدم
PUT    /api/users/:id               # تعديل مستخدم
DELETE /api/users/:id               # حذف مستخدم
PUT    /api/users/:id/permissions   # تحديث الصلاحيات
GET    /api/users/:id/permissions   # عرض الصلاحيات
```

### المنتجات (Products)
```
GET    /api/products                # قائمة المنتجات
POST   /api/products                # إضافة منتج
GET    /api/products/:id            # تفاصيل منتج
PUT    /api/products/:id            # تعديل منتج
DELETE /api/products/:id            # حذف منتج
GET    /api/products/barcode/:code  # بحث بالباركود
POST   /api/products/:id/stock      # تعديل المخزون
```

### الفئات (Categories)
```
GET    /api/categories              # قائمة الفئات
POST   /api/categories              # إضافة فئة
PUT    /api/categories/:id          # تعديل فئة
DELETE /api/categories/:id          # حذف فئة
```

### العملاء (Customers)
```
GET    /api/customers               # قائمة العملاء
POST   /api/customers               # إضافة عميل
GET    /api/customers/:id           # تفاصيل عميل
PUT    /api/customers/:id           # تعديل عميل
DELETE /api/customers/:id           # حذف عميل
GET    /api/customers/:id/sales     # مبيعات العميل
GET    /api/customers/:id/debts     # ديون العميل
```

### المبيعات (Sales)
```
GET    /api/sales                   # قائمة المبيعات
POST   /api/sales                   # إنشاء فاتورة
GET    /api/sales/:id               # تفاصيل فاتورة
PUT    /api/sales/:id/cancel        # إلغاء فاتورة
GET    /api/sales/invoice/:number   # بحث برقم الفاتورة
```

### الديون (Debts)
```
GET    /api/debts                   # قائمة الديون
GET    /api/debts/:id               # تفاصيل دين
POST   /api/debts/:id/payments      # إضافة دفعة
GET    /api/debts/overdue           # الديون المتأخرة
```

### المهمات (Tasks)
```
GET    /api/tasks                   # قائمة المهمات
POST   /api/tasks                   # إنشاء مهمة
GET    /api/tasks/:id               # تفاصيل مهمة
PUT    /api/tasks/:id               # تعديل مهمة
PUT    /api/tasks/:id/status        # تغيير الحالة
PUT    /api/tasks/:id/assign        # تعيين المهمة
GET    /api/tasks/my                # مهماتي (للموصل/العامل)
PUT    /api/tasks/:id/pickup        # تسجيل أخذ الطلب
PUT    /api/tasks/:id/complete      # إكمال المهمة
```

### التقارير (Reports)
```
GET    /api/reports/daily           # تقرير يومي
GET    /api/reports/range           # تقرير لفترة محددة
GET    /api/reports/products        # تقرير المنتجات
GET    /api/reports/employees       # تقرير الموظفين
GET    /api/reports/customers       # تقرير العملاء
GET    /api/reports/debts           # تقرير الديون
```

### الرواتب (Salaries)
```
GET    /api/salaries                # قائمة الرواتب
POST   /api/salaries/generate       # توليد رواتب الشهر
PUT    /api/salaries/:id/pay        # دفع راتب
GET    /api/salaries/employee/:id   # رواتب موظف
```

### الإشعارات (Notifications)
```
GET    /api/notifications           # إشعاراتي
PUT    /api/notifications/:id/read  # تحديد كمقروء
PUT    /api/notifications/read-all  # قراءة الكل
DELETE /api/notifications/:id       # حذف إشعار
```

### المزامنة (Sync)
```
POST   /api/sync/push               # رفع البيانات المحلية
GET    /api/sync/pull               # سحب التحديثات
GET    /api/sync/status             # حالة المزامنة
POST   /api/sync/resolve-conflict   # حل التعارضات
```

---

## 3. قواعد العمل (Business Rules)

### عند إنشاء فاتورة (Sale)
```typescript
async function createSale(data: CreateSaleDTO): Promise<Sale> {
  return await prisma.$transaction(async (tx) => {
    // 1. إنشاء الفاتورة
    const sale = await tx.sale.create({ data: saleData });

    // 2. إنشاء عناصر الفاتورة وتحديث المخزون
    for (const item of data.items) {
      await tx.saleItem.create({ ... });

      // تحديث المخزون
      const product = await tx.product.update({
        where: { id: item.productId },
        data: { currentStock: { decrement: item.quantity } }
      });

      // تسجيل حركة المخزون
      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          type: 'SALE',
          quantity: -item.quantity,
          previousStock: product.currentStock + item.quantity,
          newStock: product.currentStock
        }
      });

      // تنبيه إذا المخزون منخفض
      if (product.currentStock <= product.minStock) {
        await sendLowStockNotification(product);
      }
    }

    // 3. إذا كان الدفع مؤجل أو مزدوج، إنشاء دين
    if (data.paymentMethod !== 'CASH' && data.remainingAmount > 0) {
      await tx.debt.create({
        data: {
          customerId: data.customerId,
          saleId: sale.id,
          originalAmount: data.remainingAmount,
          remainingAmount: data.remainingAmount
        }
      });

      // تحديث إجمالي دين العميل
      await tx.customer.update({
        where: { id: data.customerId },
        data: { totalDebt: { increment: data.remainingAmount } }
      });
    }

    // 4. إذا يحتاج توصيل، إنشاء مهمة
    if (data.needsDelivery) {
      await tx.task.create({
        data: {
          title: `توصيل طلب #${sale.invoiceNumber}`,
          type: 'DELIVERY',
          saleId: sale.id,
          customerId: data.customerId,
          deliveryAddress: data.deliveryAddress,
          latitude: data.latitude,
          longitude: data.longitude,
          amountToCollect: data.remainingAmount
        }
      });
    }

    // 5. تحديث إجمالي مشتريات العميل
    if (data.customerId) {
      await tx.customer.update({
        where: { id: data.customerId },
        data: { totalPurchases: { increment: data.total } }
      });
    }

    // 6. إرسال إشعار للأدمين
    await sendNotificationToAdmins({
      type: 'SALE_COMPLETED',
      title: 'عملية بيع جديدة',
      body: `تمت عملية بيع بمبلغ ${data.total}`,
      data: { saleId: sale.id }
    });

    return sale;
  });
}
```

### عند تغيير حالة المهمة
```typescript
async function updateTaskStatus(taskId: string, newStatus: TaskStatus, userId: string): Promise<Task> {
  return await prisma.$transaction(async (tx) => {
    const task = await tx.task.findUnique({ where: { id: taskId } });

    // 1. تسجيل تاريخ التغيير
    await tx.taskStatusHistory.create({
      data: {
        taskId,
        fromStatus: task.status,
        toStatus: newStatus,
        changedById: userId
      }
    });

    // 2. تحديث الحالة
    const updatedTask = await tx.task.update({
      where: { id: taskId },
      data: {
        status: newStatus,
        ...(newStatus === 'PICKED_UP' && { pickedUpAt: new Date() }),
        ...(newStatus === 'COMPLETED' && { completedAt: new Date() })
      }
    });

    // 3. تحديد نوع الإشعار
    let notificationType: NotificationType;
    switch (newStatus) {
      case 'PICKED_UP':
        notificationType = 'DELIVERY_PICKED';
        break;
      case 'COMPLETED':
        notificationType = 'DELIVERY_COMPLETED';
        break;
      default:
        notificationType = 'TASK_UPDATED';
    }

    // 4. إرسال إشعار للأدمين
    await sendNotificationToAdmins({
      type: notificationType,
      title: `تحديث مهمة: ${task.title}`,
      body: `الحالة الجديدة: ${newStatus}`,
      data: { taskId }
    });

    return updatedTask;
  });
}
```

### عند إكمال مهمة توصيل مع تحصيل
```typescript
async function completeDeliveryTask(
  taskId: string,
  paymentMethod: PaymentMethod,
  amountCollected: number
): Promise<Task> {
  return await prisma.$transaction(async (tx) => {
    const task = await tx.task.findUnique({
      where: { id: taskId },
      include: { sale: true }
    });

    // 1. تحديث المهمة
    await tx.task.update({
      where: { id: taskId },
      data: {
        status: 'COMPLETED',
        paymentMethod,
        amountCollected,
        completedAt: new Date()
      }
    });

    // 2. إذا تم الدفع، تحديث الدين
    if (amountCollected > 0 && task.sale) {
      const debt = await tx.debt.findFirst({
        where: { saleId: task.sale.id }
      });

      if (debt) {
        // إضافة دفعة
        await tx.debtPayment.create({
          data: {
            debtId: debt.id,
            amount: amountCollected,
            method: paymentMethod
          }
        });

        // تحديث الدين
        const newPaidAmount = debt.paidAmount + amountCollected;
        const newRemaining = debt.originalAmount - newPaidAmount;

        await tx.debt.update({
          where: { id: debt.id },
          data: {
            paidAmount: newPaidAmount,
            remainingAmount: newRemaining,
            status: newRemaining === 0 ? 'PAID' : 'PARTIALLY_PAID'
          }
        });

        // تحديث دين العميل
        await tx.customer.update({
          where: { id: task.customerId },
          data: { totalDebt: { decrement: amountCollected } }
        });
      }
    }

    // 3. إشعار
    await sendNotificationToAdmins({
      type: 'DELIVERY_COMPLETED',
      title: 'تم التوصيل',
      body: `تم توصيل الطلب وتحصيل ${amountCollected}`,
      data: { taskId, saleId: task.saleId }
    });

    return task;
  });
}
```

---

## 4. نظام الصلاحيات (Middleware)

```typescript
// middleware/permissions.ts

export const checkPermission = (feature: FeatureType, action: 'view' | 'create' | 'edit' | 'delete') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    // الأدمين له صلاحيات كاملة
    if (user.role === 'ADMIN') {
      return next();
    }

    // جلب صلاحيات المستخدم
    const permission = await prisma.userPermission.findUnique({
      where: {
        userId_feature: {
          userId: user.id,
          feature
        }
      }
    });

    if (!permission) {
      return res.status(403).json({ error: 'ليس لديك صلاحية' });
    }

    const hasPermission =
      (action === 'view' && permission.canView) ||
      (action === 'create' && permission.canCreate) ||
      (action === 'edit' && permission.canEdit) ||
      (action === 'delete' && permission.canDelete);

    if (!hasPermission) {
      return res.status(403).json({ error: 'ليس لديك صلاحية لهذا الإجراء' });
    }

    next();
  };
};

// استخدام في Routes
router.get('/products', checkPermission('PRODUCTS', 'view'), productController.list);
router.post('/products', checkPermission('PRODUCTS', 'create'), productController.create);
```

---

## 5. نظام المزامنة Offline

### في السيرفر المحلي (Desktop)
```typescript
// local-server/sync.ts

class SyncManager {
  private pendingOperations: SyncOperation[] = [];
  private isOnline: boolean = false;

  // تسجيل عملية للمزامنة
  async queueOperation(operation: SyncOperation) {
    // حفظ محلياً
    await this.localDb.syncQueue.create({
      data: {
        ...operation,
        localId: generateLocalId(),
        status: 'PENDING'
      }
    });

    // محاولة المزامنة إذا متصل
    if (this.isOnline) {
      this.syncNow();
    }
  }

  // مزامنة فورية
  async syncNow() {
    const pending = await this.localDb.syncQueue.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' }
    });

    for (const op of pending) {
      try {
        // إرسال للسيرفر الرئيسي
        const result = await this.api.post('/sync/push', op);

        // تحديث المعرف المحلي بالمعرف الحقيقي
        await this.updateLocalId(op.localId, result.serverId);

        // تحديث حالة المزامنة
        await this.localDb.syncQueue.update({
          where: { id: op.id },
          data: { status: 'SYNCED', syncedAt: new Date() }
        });
      } catch (error) {
        await this.localDb.syncQueue.update({
          where: { id: op.id },
          data: { status: 'FAILED', errorMessage: error.message }
        });
      }
    }

    // إرسال الإشعارات المعلقة
    await this.sendPendingNotifications();
  }

  // مراقبة حالة الاتصال
  startConnectionMonitor() {
    setInterval(async () => {
      const wasOnline = this.isOnline;
      this.isOnline = await this.checkConnection();

      // إذا رجع الاتصال، ابدأ المزامنة
      if (!wasOnline && this.isOnline) {
        console.log('الاتصال عاد، بدء المزامنة...');
        this.syncNow();
      }
    }, 5000); // كل 5 ثواني
  }
}
```

---

## 6. نظام الإشعارات (Firebase)

```typescript
// services/notification.service.ts

import * as admin from 'firebase-admin';

class NotificationService {
  private firebase: admin.app.App;

  constructor() {
    this.firebase = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  }

  // إرسال إشعار لمستخدم
  async sendToUser(userId: string, notification: NotificationData) {
    // حفظ في قاعدة البيانات
    const saved = await prisma.notification.create({
      data: {
        userId,
        type: notification.type,
        title: notification.title,
        body: notification.body,
        data: notification.data
      }
    });

    // جلب FCM token
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true }
    });

    if (user?.fcmToken) {
      try {
        await this.firebase.messaging().send({
          token: user.fcmToken,
          notification: {
            title: notification.title,
            body: notification.body
          },
          data: notification.data,
          android: {
            priority: 'high'
          }
        });

        // تحديث حالة الإرسال
        await prisma.notification.update({
          where: { id: saved.id },
          data: { fcmSent: true, fcmSentAt: new Date() }
        });
      } catch (error) {
        await prisma.notification.update({
          where: { id: saved.id },
          data: { fcmError: error.message }
        });
      }
    }
  }

  // إرسال لكل الأدمنز
  async sendToAdmins(notification: NotificationData) {
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN', status: 'ACTIVE' }
    });

    for (const admin of admins) {
      await this.sendToUser(admin.id, notification);
    }
  }

  // إرسال لموصل محدد
  async sendToDelivery(userId: string, notification: NotificationData) {
    await this.sendToUser(userId, notification);
  }
}

export const notificationService = new NotificationService();
```

---

## 7. Cloudflare Tunnel Setup

```yaml
# cloudflare/config.yml
tunnel: YOUR_TUNNEL_ID
credentials-file: /path/to/credentials.json

ingress:
  - hostname: api.howchat.example.com
    service: http://localhost:3000
  - service: http_status:404
```

```bash
# تشغيل النفق
cloudflared tunnel run howchat-tunnel
```

---

## 8. التقارير

```typescript
// services/report.service.ts

class ReportService {
  // تقرير يومي
  async getDailyReport(date: Date) {
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const sales = await prisma.sale.findMany({
      where: {
        createdAt: { gte: startOfDay, lte: endOfDay },
        status: 'COMPLETED'
      },
      include: { items: true }
    });

    const totalRevenue = sales.reduce((sum, s) => sum + Number(s.total), 0);
    const totalCost = sales.reduce((sum, s) =>
      sum + s.items.reduce((itemSum, i) =>
        itemSum + (Number(i.costPrice) * i.quantity), 0
      ), 0
    );

    return {
      date,
      totalSales: sales.length,
      totalRevenue,
      totalCost,
      grossProfit: totalRevenue - totalCost,
      cashReceived: sales
        .filter(s => s.paymentMethod === 'CASH')
        .reduce((sum, s) => sum + Number(s.paidAmount), 0),
      deferredAmount: sales
        .reduce((sum, s) => sum + Number(s.remainingAmount), 0)
    };
  }

  // تقرير لفترة
  async getRangeReport(startDate: Date, endDate: Date) {
    // Similar logic for date range
  }
}
```

---

## ملخص الجداول والعلاقات

| الجدول | العلاقات الرئيسية |
|--------|------------------|
| User | → UserPermission, Sale, Task, Notification, SalaryRecord |
| Product | → Category, SaleItem, StockMovement |
| Customer | → Sale, Debt, Task |
| Sale | → SaleItem, Debt, Task |
| Task | → TaskStatusHistory, User (creator & assignee) |
| Debt | → DebtPayment, Customer, Sale |

---

## الخطوات التالية

1. **تهيئة المشروع**
   ```bash
   mkdir howchat && cd howchat
   npm init -y
   npm install prisma @prisma/client express typescript
   npx prisma init
   ```

2. **نسخ schema.prisma**

3. **تشغيل Migration**
   ```bash
   npx prisma migrate dev --name init
   ```

4. **بدء التطوير**
   - Auth Controllers
   - Products CRUD
   - Sales Flow
   - Tasks System
   - Sync System

5. **إعداد Firebase & Cloudflare**

6. **تطوير تطبيقات الهاتف**
