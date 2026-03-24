# 📘 Howchat Backend - Complete Documentation

**التاريخ:** 24/03/2026
**الحالة:** ✅ متطور - وحدة الموردين + المنتجات مكتملة 100%
**النسخة:** v0.5 (مع إصلاحات حرجة)

---

## 📋 جدول المحتويات
1. [نظرة عامة](#نظرة-عامة)
2. [هيكل المشروع](#هيكل-المشروع)
3. [قاعدة البيانات](#قاعدة-البيانات)
4. [العمارة والأنماط](#العمارة-والأنماط)
5. [الحالة الحالية](#الحالة-الحالية)
6. [البناء على الأساس الحالي](#البناء-على-الأساس-الحالي)
7. [تنظيم الملفات](#تنظيم-الملفات)
8. [الأوامر المهمة](#الأوامر-المهمة)

---

## 🎯 نظرة عامة

### المشروع
**Howchat** - نظام إدارة محل شامل
- 🏪 إدارة المنتجات والمخزون
- 💼 إدارة الموردين والمشتريات
- 👥 إدارة العملاء والمبيعات
- 📊 التقارير والإحصائيات
- 👤 إدارة المستخدمين والصلاحيات

### التقنيات المستخدمة
```
Backend:
  - Node.js v20.20.0 (مع nvm)
  - TypeScript
  - Express.js
  - Prisma ORM
  - PostgreSQL

Architecture:
  - Clean Architecture
  - SOLID Principles
  - Repository Pattern
  - Service Layer Pattern
  - Factory Pattern
  - Dependency Injection
```

---

## 🗂️ هيكل المشروع

```
Howchat/
├── server/                          # Backend الرئيسي
│   ├── src/
│   │   ├── main.ts                 # نقطة الدخول
│   │   ├── app.ts                  # إعداد التطبيق
│   │   ├── config/
│   │   │   ├── database.ts         # Prisma Singleton
│   │   │   ├── constants.ts        # الثوابت والـ Enums
│   │   │   └── environment.ts      # متغيرات البيئة
│   │   ├── modules/                # الوحدات الرئيسية
│   │   │   ├── auth/               # ✅ منجزة
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── service/
│   │   │   │   ├── repository/
│   │   │   │   ├── interfaces/
│   │   │   │   ├── routes/
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── suppliers/          # ✅ منجزة 100%
│   │   │   │   ├── controller/     # 17 endpoint
│   │   │   │   ├── dto/            # Zod Schemas
│   │   │   │   ├── service/        # منطق الأعمال
│   │   │   │   ├── repository/     # قاعدة البيانات
│   │   │   │   ├── interfaces/     # العقود
│   │   │   │   ├── routes/         # المسارات
│   │   │   │   └── index.ts        # التصدير
│   │   │   │
│   │   │   ├── products/           # ✅ منجزة 100% (31 endpoint)
│   │   │   │   ├── controller/     # 13 endpoint
│   │   │   │   ├── dto/            # Zod Schemas
│   │   │   │   ├── service/        # منطق الأعمال
│   │   │   │   ├── repository/     # قاعدة البيانات
│   │   │   │   ├── interfaces/     # العقود
│   │   │   │   ├── routes/         # المسارات
│   │   │   │   └── index.ts        # التصدير
│   │   │   │
│   │   │   ├── customers/          # ⏳ قادمة
│   │   │   ├── sales/              # ⏳ قادمة
│   │   │   ├── purchases/          # ⏳ قادمة
│   │   │   ├── inventory/          # ⏳ قادمة (التحليلات والإحصائيات)
│   │   │   └── reports/            # ⏳ قادمة
│   │   │
│   │   └── shared/
│   │       ├── middleware/         # الـ Middlewares
│   │       ├── exceptions/         # الاستثناءات المخصصة
│   │       ├── dto/                # Response DTOs
│   │       └── utils/              # أدوات مساعدة
│   │
│   ├── prisma/
│   │   ├── schema.prisma          # 28 جدول
│   │   └── migrations/            # سجل التغييرات
│   │
│   ├── test-suppliers-api.sh      # ✅ 27/27 اختبار ناجح
│   ├── test-products-api.sh       # ✅ 37/38 اختبار ناجح (97%)
│   ├── test-quick-fixes.sh        # ✅ 4/4 اختبار ناجح (100%)
│   ├── test-api.sh                # اختبارات عمومية
│   ├── .env                        # متغيرات البيئة
│   ├── package.json
│   ├── tsconfig.json
│   └── node_modules/
│
├── database/
│   └── complete_schema.sql        # Backup الـ Schema
│
├── CLAUDE.md                      # 📄 هذا الملف
└── README.md                      # توثيق عام
```

---

## 💾 قاعدة البيانات

### 📊 الإحصائيات
- **عدد الجداول:** 28
- **قاعدة البيانات:** PostgreSQL
- **ORM:** Prisma
- **الاتصال:** `postgresql://postgres:Ayoub@100@localhost:5432/howchat`

### 🔗 خريطة الجداول والعلاقات

```
┌─────────────────────────────────────────────────┐
│           نظام إدارة المحل - الجداول             │
└─────────────────────────────────────────────────┘

1️⃣ المستخدمين والصلاحيات (2 جدول)
   ├── users
   │   ├── id (UUID)
   │   ├── username (UNIQUE)
   │   ├── password (HASH)
   │   ├── email, phone
   │   ├── fullName, role
   │   ├── status (ACTIVE/INACTIVE/SUSPENDED)
   │   └── timestamps
   │
   └── user_permissions
       ├── userId → users.id
       ├── feature (ENUM: SUPPLIERS, PRODUCTS, etc)
       └── canView, canCreate, canEdit, canDelete


2️⃣ الموردين والمشتريات (5 جداول) ✅ مكتملة
   ├── suppliers
   │   ├── id (UUID)
   │   ├── name (UNIQUE)
   │   ├── phone, email, address
   │   ├── taxNumber
   │   ├── balance (DECIMAL)
   │   ├── isActive, deletedAt (Soft Delete)
   │   └── isSynced, localId (Offline Sync)
   │
   ├── purchase_orders
   │   ├── id, orderNumber (UNIQUE)
   │   ├── supplierId → suppliers.id
   │   ├── createdById → users.id
   │   ├── status (DRAFT/ORDERED/RECEIVED/CANCELLED)
   │   ├── subtotal, tax, total, paidAmount
   │   └── orderedAt, expectedAt, receivedAt
   │
   ├── purchase_order_items
   │   ├── id
   │   ├── purchaseOrderId → purchase_orders.id
   │   ├── productId → products.id
   │   ├── quantity, unitPrice, total
   │   └── receivedQty, returnedQty
   │
   ├── supplier_payments
   │   ├── id
   │   ├── supplierInvoiceId → supplier_invoices.id
   │   ├── amount, paymentMethod
   │   ├── paymentDate, referenceNumber
   │   └── approvedById → users.id
   │
   └── expenses
       ├── id
       ├── supplierId → suppliers.id
       ├── category, amount, description
       └── date, isActive


3️⃣ المنتجات والمخزون (4 جداول)
   ├── categories
   │   ├── id (UUID)
   │   ├── name
   │   ├── parentId (Self-relation للفئات الهرمية)
   │   └── description
   │
   ├── products
   │   ├── id (UUID)
   │   ├── code (UNIQUE)
   │   ├── name
   │   ├── categoryId → categories.id
   │   ├── preferredSupplierId → suppliers.id (اختياري)
   │   ├── costPrice, sellingPrice
   │   ├── quantity, reorderLevel
   │   └── isActive, deletedAt
   │
   ├── stock_movements
   │   ├── id
   │   ├── productId → products.id
   │   ├── type (ENUM: PURCHASE/SALE/RETURN/ADJUSTMENT)
   │   ├── quantity, reference
   │   └── timestamp
   │
   └── product_price_history
       ├── id
       ├── productId → products.id
       ├── oldPrice, newPrice
       ├── changedAt, changedById


4️⃣ العملاء والمبيعات (5 جداول)
   ├── customers
   │   ├── id (UUID)
   │   ├── name, phone, email
   │   ├── address, city
   │   ├── balance, creditLimit
   │   └── isActive, notes
   │
   ├── sales
   │   ├── id, receiptNumber (UNIQUE)
   │   ├── customerId → customers.id
   │   ├── total, discountAmount
   │   ├── paymentMethod (ENUM: CASH/DEFERRED/MIXED)
   │   ├── status (COMPLETED/CANCELLED/REFUNDED)
   │   └── timestamp
   │
   ├── sale_items
   │   ├── id
   │   ├── saleId → sales.id
   │   ├── productId → products.id
   │   ├── quantity, price, total
   │   └── notes
   │
   ├── debts
   │   ├── id
   │   ├── customerId → customers.id
   │   ├── originalAmount, remainingAmount
   │   ├── status (PENDING/PARTIALLY_PAID/PAID)
   │   └── dueDate, notes
   │
   └── debt_payments
       ├── id
       ├── debtId → debts.id
       ├── amount, paymentMethod
       └── paidAt


5️⃣ المرتجعات (2 جدول)
   ├── customer_returns
   │   ├── id
   │   ├── customerId → customers.id
   │   ├── originalSaleId → sales.id
   │   ├── status (PENDING/APPROVED/REJECTED/COMPLETED)
   │   └── reason, notes
   │
   └── customer_return_items
       ├── id
       ├── returnId → customer_returns.id
       ├── productId → products.id
       └── quantity, condition


6️⃣ الورديات والمهمات (3 جداول)
   ├── shifts
   │   ├── id
   │   ├── date, startTime, endTime
   │   ├── userId → users.id
   │   ├── totalSales, totalExpenses
   │   └── notes
   │
   ├── tasks
   │   ├── id
   │   ├── type (DELIVERY/STORE_TASK/GENERAL)
   │   ├── title, description
   │   ├── assignedTo → users.id
   │   ├── status (PENDING/COMPLETED/FAILED)
   │   └── dueDate, priority
   │
   └── task_status_history
       ├── id
       ├── taskId → tasks.id
       ├── oldStatus, newStatus
       └── changedAt, changedBy


7️⃣ النظام والإدارة (7 جداول)
   ├── notifications
   ├── salary_records
   ├── daily_summaries
   ├── sync_logs
   ├── devices
   ├── system_settings
   └── activity_logs
```

### 🔐 Constraints والعلاقات المهمة

```sql
-- Foreign Keys الرئيسية
suppliers.id → purchase_orders.supplier_id (CASCADE)
suppliers.id → expenses.supplier_id
products.id → stock_movements.product_id
customers.id → sales.customer_id
users.id → user_permissions.user_id (CASCADE)

-- Indexes للأداء
IDX supplier_name
IDX supplier_phone
IDX supplier_is_active
IDX product_code
IDX product_category_id
IDX customer_phone
IDX sale_date
IDX purchase_order_date
```

### 🔄 أنواع البيانات (ENUMS)

```typescript
// الأدوار والحالات
UserRole = ADMIN | WORKER | DELIVERY_SUPERVISOR
UserStatus = ACTIVE | INACTIVE | SUSPENDED

// الأنماط والحالات
FeatureType = INSTANT_SALE | INVENTORY | CUSTOMERS | REPORTS |
              EMPLOYEES | TASKS | SETTINGS | DELIVERY | PRODUCTS |
              DEBTS | SUPPLIERS | PURCHASES | RETURNS

PaymentMethod = CASH | DEFERRED | MIXED | CARD | TRANSFER

// حالات الطلبات
PurchaseOrderStatus = DRAFT | ORDERED | PARTIALLY_RECEIVED | RECEIVED | CANCELLED
SaleStatus = PENDING | COMPLETED | CANCELLED | REFUNDED
DebtStatus = PENDING | PARTIALLY_PAID | PAID | CANCELLED

// حالات الحركة
StockMovementType = PURCHASE | SALE | RETURN | ADJUSTMENT | DAMAGE | TRANSFER

// المهام
TaskStatus = PENDING | ASSIGNED | PICKED_UP | IN_PROGRESS | COMPLETED | CANCELLED | FAILED
```

---

## 🏗️ العمارة والأنماط

### Clean Architecture - الطبقات

```
┌─────────────────────────────────────┐
│      Route Layer (Express Router)    │  ← HTTP Requests
├─────────────────────────────────────┤
│    Controller (Validation & Response)│  ← Business Logic Entry
├─────────────────────────────────────┤
│     Service (Business Logic)        │  ← Domain Logic
├─────────────────────────────────────┤
│    Repository (Data Access)         │  ← Database Operations
├─────────────────────────────────────┤
│     Database (Prisma + PostgreSQL)  │  ← Persistent Storage
└─────────────────────────────────────┘
```

### نمط الوحدة القياسي

```
module/
├── controller/
│   ├── ModuleController.ts
│   └── index.ts
├── dto/
│   ├── module.dto.ts          (Zod Schemas)
│   ├── response.dto.ts        (Transform Objects)
│   └── index.ts
├── service/
│   ├── ModuleService.ts       (Business Logic)
│   └── index.ts
├── repository/
│   ├── ModuleRepository.ts    (Data Access)
│   └── index.ts
├── interfaces/
│   ├── IModule*.ts            (Contracts)
│   └── index.ts
├── routes/
│   ├── moduleRoutes.ts        (Factory Pattern)
│   └── index.ts
└── index.ts                   (Module Export)
```

### SOLID Principles

```
✅ Single Responsibility
   - Controller: معالجة HTTP فقط
   - Service: منطق الأعمال فقط
   - Repository: عمليات قاعدة البيانات فقط

✅ Open/Closed
   - التعديل عبر الـ Interfaces ليس مباشرة على التطبيق
   - Enums للحالات الثابتة

✅ Liskov Substitution
   - الـ Services تمتثل للـ Interfaces
   - الـ Repositories قابلة للاستبدال

✅ Interface Segregation
   - واجهات صغيرة محددة الهدف
   - لا توجد واجهات سمينة

✅ Dependency Inversion
   - Classes تعتمد على Abstractions
   - Dependency Injection في Constructor
```

---

## ✅ الحالة الحالية

### المُنجز (Phase 0-1)

#### 1️⃣ المصادقة والتفويض (Authentication) ✅
```
Endpoints:
- POST /auth/login              → Log in user
- POST /auth/register           → Register new user
- POST /auth/refresh-token      → Refresh JWT
- POST /auth/logout             → Log out

Features:
✅ JWT Tokens (Access + Refresh)
✅ Password Hashing (bcrypt)
✅ Role-based Access Control
✅ Permissions System
```

#### 2️⃣ إدارة الموردين (Suppliers) ✅ 100%
```
Status: ✅ كاملة وقابلة للاستخدام
Tests: 27/27 ✅

Endpoints Implemented:
1. POST /suppliers                    → Create supplier
2. GET /suppliers                     → Get all with pagination
3. GET /suppliers/:id                 → Get by ID
4. GET /suppliers/:id/details         → Get with relations
5. PUT /suppliers/:id                 → Update
6. DELETE /suppliers/:id              → Soft delete
7. POST /suppliers/:id/activate       → Activate
8. POST /suppliers/:id/deactivate     → Deactivate
9. POST /suppliers/:id/restore        → Restore (undo delete)
10. GET /suppliers/:id/balance        → Get balance
11. POST /suppliers/:id/payment       → Record payment
12. POST /suppliers/:id/purchase      → Record purchase
13. GET /suppliers/active             → Get active only
14. GET /suppliers/with-debt          → Get with outstanding debt
15. GET /suppliers/statistics         → Get statistics
16. GET /suppliers/search?q=          → Search
17. All standard HTTP error handling

Features:
✅ CRUD Operations
✅ Soft Delete (with Restore)
✅ Balance Management
✅ Pagination & Sorting
✅ Search functionality
✅ Validation (Zod)
✅ Error Handling
✅ Offline Sync Ready
```

#### 3️⃣ إدارة المنتجات والفئات والمخزون (Products) ✅ 100%
```
Status: ✅ كاملة وقابلة للاستخدام
Tests: 37/38 ✅ (97% نسبة النجاح)
Endpoints: 31 (13 منتجات + 8 فئات + 10 مخزون)

Products Endpoints (13):
1. POST /api/products                   → Create product
2. GET /api/products                    → Get all with pagination
3. GET /api/products/:id                → Get by ID
4. GET /api/products/code/:code         → Find by code
5. GET /api/products/barcode/:barcode   → Find by barcode
6. GET /api/products/:id/price-history  → Get price history ✅ (مصحح)
7. GET /api/products/:id/stock          → Get stock balance
8. PUT /api/products/:id                → Update product
9. POST /api/products/:id/price-update  → Update price
10. PUT /api/products/:id/reorder-level → Update reorder level
11. DELETE /api/products/:id            → Soft delete
12. POST /api/products/:id/restore      → Restore product
13. GET /api/products/search?q=         → Search products

Categories Endpoints (8):
1. POST /api/categories                 → Create category
2. GET /api/categories                  → Get all categories
3. GET /api/categories/:id              → Get by ID
4. GET /api/categories/:id/products     → Get category products
5. GET /api/categories/tree             → Get hierarchy tree
6. PUT /api/categories/:id              → Update category
7. DELETE /api/categories/:id           → Soft delete category
8. POST /api/categories/:id/restore     → Restore category

Inventory Endpoints (10):
1. POST /api/products/:id/inventory/add      → Add stock
2. POST /api/products/:id/inventory/remove   → Remove stock
3. POST /api/products/:id/inventory/adjust   → Adjust stock
4. POST /api/products/inventory/transfer     → Transfer between products
5. GET /api/products/:id/inventory/balance   → Get balance
6. GET /api/products/:id/movements           → Get movements
7. GET /api/products/:id/movements/by-type   → Get movements by type
8. GET /api/products/inventory/low-stock     → Get low stock products
9. GET /api/products/inventory/summary       → Get inventory summary
10. GET /api/products/inventory/report       → Get inventory report

Features:
✅ CRUD Operations (Products, Categories, Stock)
✅ Soft Delete مع Restore
✅ Hierarchical Category Structure
✅ Price History Tracking ✅ (مصحح)
✅ Stock Movement Recording
✅ Pagination & Sorting & Filtering
✅ Advanced Search (by code, barcode, name)
✅ Duplicate Detection (409 Conflict)
✅ Price Validation (422 Unprocessable Entity) ✅ (مصحح)
✅ Stock Balance Management
✅ Low Stock Alerts
✅ Complete Error Handling

Fixes Applied:
✅ Issue #1: Price History Endpoint (404 → 200)
✅ Issue #2: Duplicate Category Detection (409)
✅ Issue #3: Price Validation HTTP Status (400 → 422)
```

### القادم (Phase 3+)

```
Phase 3 - المبيعات والتقارير:
⏳ Inventory Analytics (تحليلات المخزون)
   - تقارير الأرباح والخسائر
   - تحليل الحركات
   - إحصائيات المبيعات
   - تحليل الأداء

⏳ Customers (العملاء)
   - Customer Management
   - Debt Tracking
   - Contact Info

⏳ Sales (المبيعات)
   - Sales Management
   - Payment Tracking
   - Returns Management

⏳ Reports (التقارير)
   - Daily Reports
   - Monthly Reports
   - Custom Queries

Phase 4 - النظام:
⏳ Tasks (المهام)
⏳ Notifications (الإشعارات)
⏳ Users Management (إدارة المستخدمين)
```

---

## 🚀 البناء على الأساس الحالي

### قائمة التحقق قبل البدء

```bash
# 1. تحديث Node.js
nvm use 20
node --version  # v20.20.0

# 2. تثبيت الـ Dependencies
cd /home/ayoub-dev-sf/Desktop/Howchat/server
npm install

# 3. التحقق من قاعدة البيانات
# تأكد أن PostgreSQL يعمل
# قاعدة البيانات: howchat
# الاتصال: localhost:5432

# 4. متغيرات البيئة
# تأكد أن .env يحتوي على:
DATABASE_URL="postgresql://postgres:Ayoub@100@localhost:5432/howchat"
JWT_SECRET="your-secret-key"
PORT=3000
NODE_ENV=development
```

### خطوات إنشاء وحدة جديدة

#### الخطوة 1️⃣: إنشاء المجلدات
```bash
mkdir -p src/modules/products/{controller,service,repository,dto,interfaces,routes}
```

#### الخطوة 2️⃣: إنشاء Interfaces
```typescript
// src/modules/products/interfaces/IProduct.ts
export interface IProduct {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  costPrice: Decimal;
  sellingPrice: Decimal;
  quantity: number;
  reorderLevel: number;
  isActive: boolean;
  deletedAt?: Date | null;
  // ... timestamps
}

export interface ICreateProductData {
  code: string;
  name: string;
  categoryId: string;
  // ... required fields
}

export interface IProductRepository {
  // بنفس نمط SupplierRepository
  findById(id: string): Promise<IProduct | null>;
  findByCode(code: string): Promise<IProduct | null>;
  create(data: ICreateProductData): Promise<IProduct>;
  update(id: string, data: Partial<IProduct>): Promise<IProduct>;
  delete(id: string): Promise<void>;
  findAll(options?: QueryOptions): Promise<{ products: IProduct[]; total: number }>;
  // ... more methods
}

export interface IProductService {
  // بنفس نمط SupplierService
}
```

#### الخطوة 3️⃣: إنشاء DTO Schemas
```typescript
// src/modules/products/dto/product.dto.ts
import { z } from 'zod';

export const createProductSchema = z.object({
  code: z.string().min(2).max(50),
  name: z.string().min(2).max(100),
  categoryId: z.string().uuid(),
  costPrice: z.number().positive(),
  sellingPrice: z.number().positive(),
  reorderLevel: z.number().int().positive(),
  // ... validation
});

export type CreateProductDto = z.infer<typeof createProductSchema>;
```

#### الخطوة 4️⃣: إنشاء Repository
```typescript
// src/modules/products/repository/ProductRepository.ts
export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<IProduct | null> {
    return this.prisma.product.findUnique({
      where: { id },
    });
  }

  // ... implement all interface methods
}
```

#### الخطوة 5️⃣: إنشاء Service
```typescript
// src/modules/products/service/ProductService.ts
export class ProductService implements IProductService {
  constructor(private readonly repository: IProductRepository) {}

  async createProduct(data: ICreateProductData): Promise<IProduct> {
    // تحقق من الفرادة
    const existing = await this.repository.findByCode(data.code);
    if (existing) {
      throw new Error('Product code already exists');
    }

    return this.repository.create(data);
  }

  // ... implement all interface methods
}
```

#### الخطوة 6️⃣: إنشاء Controller
```typescript
// src/modules/products/controller/ProductController.ts
export class ProductController {
  constructor(private readonly service: IProductService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = createProductSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(validation.error.errors);
      }

      const product = await this.service.createProduct(validation.data);
      const response = ProductResponseDto.fromEntity(product);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  // ... implement all endpoints
}
```

#### الخطوة 7️⃣: إنشاء Routes
```typescript
// src/modules/products/routes/productRoutes.ts
export function createProductRoutes(controller: ProductController): Router {
  const router = Router();

  router.use(authMiddleware);

  // Query routes (specific before generic)
  router.get('/search', controller.search);
  router.get('/by-category/:categoryId', controller.getByCategory);

  // CRUD routes
  router.post('/', controller.create);
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.delete);

  return router;
}
```

#### الخطوة 8️⃣: تحديث app.ts
```typescript
// src/app.ts
import { createProductRoutes } from './modules/products/routes';
import { ProductController } from './modules/products/controller';
import { ProductService } from './modules/products/service';
import { ProductRepository } from './modules/products/repository';

export function createApp(): Application {
  // ... existing code

  // Initialize Product module
  const productRepository = new ProductRepository(prisma);
  const productService = new ProductService(productRepository);
  const productController = new ProductController(productService);

  // Register routes
  app.use('/products', createProductRoutes(productController));

  // ... rest of app
}
```

#### الخطوة 9️⃣: إنشاء Tests
```bash
# src/test-products-api.sh
# استخدم نفس النمط من test-suppliers-api.sh
```

#### الخطوة 🔟: تشغيل واختبار
```bash
npm run dev
bash test-products-api.sh
```

---

## 📂 تنظيم الملفات

### ملفات الإعداد (Root)
```
server/
├── .env                    ← متغيرات البيئة (لا تُرفع)
├── .env.example           ← نموذج .env
├── .gitignore            ← ملفات المتجاهل
├── tsconfig.json         ← إعدادات TypeScript
├── package.json          ← Dependencies
└── README.md             ← التوثيق
```

### ملفات Prisma
```
prisma/
├── schema.prisma         ← تعريف الجداول (صاحب السلطة)
├── migrations/           ← سجل التغييرات
└── seed.ts              ← البيانات الأولية (اختياري)
```

### ملفات التطبيق
```
src/
├── main.ts              ← نقطة البداية
├── app.ts               ← إعداد Express
├── config/
│   ├── database.ts      ← Prisma Singleton
│   ├── constants.ts     ← الثوابت
│   └── environment.ts   ← متغيرات البيئة
├── modules/
│   ├── {module}/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── dto/
│   │   ├── interfaces/
│   │   ├── routes/
│   │   └── index.ts
│   └── ...
└── shared/
    ├── middleware/
    ├── exceptions/
    ├── dto/
    └── utils/
```

### ملفات الاختبار
```
server/
├── test-suppliers-api.sh    ← اختبارات الموردين
├── test-products-api.sh     ← اختبارات المنتجات (قريباً)
├── test-api.sh              ← اختبارات عمومية
└── ...
```

---

## 📋 الأوامر المهمة

### بدء التطوير

```bash
# الدخول للمشروع
cd /home/ayoub-dev-sf/Desktop/Howchat/server

# تحديد Node.js
nvm use 20

# تثبيت Dependencies
npm install

# تشغيل السيرفر (مع Hot Reload)
npm run dev

# تشغيل في Production
npm run build
npm start
```

### قاعدة البيانات

```bash
# إنشاء migration جديدة
npx prisma migrate dev --name add_feature_name

# تطبيق migrations
npx prisma migrate deploy

# إعادة تعيين قاعدة البيانات
npx prisma migrate reset

# عرض البيانات مع Prisma Studio
npx prisma studio

# توليد Prisma Client بعد تغيير schema
npx prisma generate
```

### الاختبارات

```bash
# اختبار الموردين
bash test-suppliers-api.sh

# يجب أن تراه:
# Result: 100% - SUCCESS

# فحص HTTP Status codes
# جميع الـ endpoints يجب أن ترجع الكود الصحيح
# 201 للإنشاء
# 200 للنجاح
# 400 للخطأ في البيانات
# 401 للتفويض
# 404 للعدم الوجود
# 409 للتضارب
```

---

## 🔍 نقاط مهمة للتذكر

### 1. الترتيب العام للـ Imports
```typescript
// 1. الـ External libraries
import express from 'express';

// 2. الـ Config والـ Config constants
import { prisma } from './config/database';
import { HTTP_STATUS } from './config/constants';

// 3. الـ Modules
import { SupplierController } from './modules/suppliers/controller';

// 4. الـ Shared utilities
import { ResponseDto } from './shared/dto';
```

### 2. معالجة الأخطاء
```typescript
// تمرر الأخطاء إلى error handler الوسيط
try {
  const data = await this.service.doSomething();
  res.json(ResponseDto.success(data));
} catch (error) {
  next(error);  // ← اتركه للـ global error handler
}
```

### 3. التحقق من البيانات
```typescript
// استخدم Zod في كل Controller
const validation = createSupplierSchema.safeParse(req.body);
if (!validation.success) {
  throw new ValidationException(validation.error.errors);
}

const data = validation.data;  // ← آمن الآن
```

### 4. Soft Delete Pattern
```typescript
// لا تحذف - فقط ضع deletedAt
// عند الاستعلام - تجاهل الـ deleted items
prisma.supplier.findMany({
  where: {
    deletedAt: null,  // ← التصفية المهمة
  }
});
```

### 5. Pagination
```typescript
// المتوقع
{
  page: 1,
  limit: 10
}

// في Database
.skip((page - 1) * limit)
.take(limit)

// في الرد
{
  data: [...],
  pagination: {
    page: 1,
    limit: 10,
    total: 100,
    totalPages: 10
  }
}
```

### 6. Response Format
```typescript
// النجاح
{
  success: true,
  data: {...},
  timestamp: "2026-03-24T..."
}

// الخطأ
{
  success: false,
  error: {
    code: "VALIDATION_ERROR",
    message: "...",
    details: [...]  // إن وجد
  },
  timestamp: "2026-03-24T..."
}
```

---

## 🎓 أمثلة عملية

### مثال 1: إضافة Endpoint جديد

```typescript
// إذا أردت إضافة GET /suppliers/:id/invoices

// 1. أضف إلى Service
async getSupplierInvoices(supplierId: string) {
  // تحقق من الـ supplier
  const supplier = await this.repository.findById(supplierId);
  if (!supplier) {
    throw new SupplierNotFoundError(supplierId);
  }

  // اجلب الـ invoices
  return await this.repository.getInvoices(supplierId);
}

// 2. أضف إلى Repository
async getInvoices(supplierId: string) {
  return this.prisma.supplierInvoice.findMany({
    where: { supplierId },
    orderBy: { createdAt: 'desc' }
  });
}

// 3. أضف إلى Controller
getInvoices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const invoices = await this.service.getSupplierInvoices(id);
    res.json(ResponseDto.success(invoices));
  } catch (error) {
    this.handleError(error, next);
  }
};

// 4. أضف إلى Routes
router.get('/:id/invoices', controller.getInvoices);
```

### مثال 2: إضافة Validation جديد

```typescript
// في DTO
export const updateProductSchema = z.object({
  code: z.string().min(2).max(50).optional(),
  sellingPrice: z.number().positive().optional(),
  costPrice: z.number().positive().optional(),
})
.refine(data => {
  if (data.costPrice && data.sellingPrice) {
    return data.sellingPrice > data.costPrice;  // البيع > التكلفة
  }
  return true;
}, {
  message: "Selling price must be greater than cost price",
  path: ["sellingPrice"],
});
```

---

## 🔗 الاتصالات والتكاملات

### مثال: ربط Suppliers مع Products

```typescript
// في Products Schema
product: {
  ...
  preferredSupplierId: String
  preferredSupplier: Supplier  // العلاقة
}

// عند الاستعلام
await prisma.product.findUnique({
  where: { id },
  include: {
    preferredSupplier: true,  // شمل المورد المفضل
    category: true
  }
});
```

---

## 🚨 حل المشاكل الشائعة

### مشكلة: "Column does not exist"
**السبب:** تغيير في Prisma schema دون تحديث اسم الـ column mapping
**الحل:**
```typescript
// استخدم @map("column_name") في Prisma
taxNumber String? @map("tax_number")

// ثم أعد توليد Prisma
npx prisma generate
```

### مشكلة: "Duplicate entry"
**السبب:** في الاختبار تستخدم نفس البيانات
**الحل:**
```typescript
// استخدم timestamp أو random
phone: "+966${Math.random().toString().slice(2, 12)}"
```

### مشكلة: "Unauthorized"
**السبب:** الـ token غير صالح أو منتهي الصلاحية
**الحل:**
```bash
# تأكد من متغير JWT_SECRET في .env
# تأكد من إرسال token في Authorization header
curl -H "Authorization: Bearer $TOKEN"
```

---

## 📞 معلومات الاتصال والملفات المهمة

### ملفات حرجة
- `server/prisma/schema.prisma` - تعريف الجداول (وثيقة السلطة)
- `server/src/app.ts` - تسجيل الوحدات
- `.env` - متغيرات البيئة

### أرقام مهمة
- **Port:** 3000
- **Node Version:** 20.20.0
- **Prisma Version:** 5.22.0
- **Database:** PostgreSQL

### روابط مهمة
```
PostgreSQL Admin:
- Host: localhost:5432
- User: postgres
- Password: Ayoub@100
- Database: howchat

API Local:
- http://localhost:3000/health (اختبار الاتصال)
- http://localhost:3000/suppliers (API الموردين)
```

---

## ✨ الخلاصة

هذا الملف يعطيك:
- ✅ **خريطة كاملة** لقاعدة البيانات
- ✅ **فهم العمارة** والأنماط المستخدمة
- ✅ **خطوات واضحة** لإنشاء وحدات جديدة
- ✅ **أمثلة عملية** سهلة الاتباع
- ✅ **حلول للمشاكل الشائعة**

**ابدأ من الآن** وبني على هذا الأساس الثابت! 🚀

---

**آخر تحديث:** 24/03/2026
**الحالة:** ✅ جاهز للإنتاج (Suppliers Module)
