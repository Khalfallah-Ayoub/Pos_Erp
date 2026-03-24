# 🚀 Products & Inventory Module - Detailed Prompt

## السياق الأساسي:
أنا أعمل على مشروع Howchat Backend في:
`/home/ayoub-dev-sf/Desktop/Howchat`

**الملف الأساسي للمرجع:** `/home/ayoub-dev-sf/Desktop/Howchat/CLAUDE.md`

---

## المطلوب: وحدة المنتجات وإدارة المخزون (Products + Inventory)

اتبع نفس البنية من Suppliers Module الموجودة في CLAUDE.md وطبقها على المنتجات.

---

## 📊 الجداول الأربعة المطلوبة:

### 1. Categories (فئات المنتجات)
```
Columns: id, name (UNIQUE), parentId (self-relation), description, isActive, timestamps, deletedAt
Relations: Has many Products, Has many sub-Categories
Soft Delete: YES
```

### 2. Products (المنتجات)
```
Columns: id, code (UNIQUE), name, description, categoryId (FK), preferredSupplierId (FK, optional),
         costPrice, sellingPrice, quantity, reorderLevel, unit, barcode (UNIQUE, optional),
         isActive, timestamps, deletedAt
Relations: Belongs to Category, Belongs to Supplier, Has many StockMovements, Has many PriceHistory
Soft Delete: YES
Indexes: code, barcode, categoryId, isActive, reorderLevel
```

### 3. StockMovements (حركات المخزون)
```
Columns: id, productId (FK - CASCADE), type (ENUM), quantity, reference, notes, createdById (FK),
         createdAt, deletedAt
Types: PURCHASE | SALE | RETURN | ADJUSTMENT | DAMAGE | TRANSFER
Relations: Belongs to Product, Belongs to User
Soft Delete: YES (للحركات)
```

### 4. ProductPriceHistory (سجل تغيير الأسعار)
```
Columns: id, productId (FK - CASCADE), oldPrice, newPrice, changedById (FK), reason, changedAt, createdAt
Relations: Belongs to Product, Belongs to User
```

---

## 🔗 Endpoints المطلوبة (45+):

### Categories (8):
```
POST   /products/categories
GET    /products/categories
GET    /products/categories/:id
GET    /products/categories/:id/products
GET    /products/categories/tree
PUT    /products/categories/:id
DELETE /products/categories/:id
POST   /products/categories/:id/restore
```

### Products (13):
```
POST   /products
GET    /products (with filter, search, pagination)
GET    /products/:id
GET    /products/code/:code
GET    /products/barcode/:barcode
GET    /products/:id/price-history
GET    /products/:id/stock
PUT    /products/:id
PUT    /products/:id/reorder-level
DELETE /products/:id
POST   /products/:id/restore
GET    /products/search?q=...
POST   /products/:id/price-update
```

### Inventory Management (10):
```
POST   /products/:id/inventory/add
POST   /products/:id/inventory/remove
POST   /products/:id/inventory/adjust
POST   /products/:id/inventory/transfer
GET    /products/:id/inventory/balance
GET    /products/:id/movements
GET    /products/:id/movements/by-type
GET    /products/inventory/low-stock
GET    /products/inventory/summary
GET    /products/inventory/report
```

### Reports (8):
```
GET    /products/statistics
GET    /products/by-category/:catId
GET    /products/top-selling
GET    /products/slow-moving
GET    /products/value-analysis
GET    /products/expiry-alert (optional)
POST   /products/export/csv
POST   /products/export/pdf
```

---

## 📝 DTOs المطلوبة:

### Product DTOs:
- `createProductSchema` - code, name, categoryId, costPrice, sellingPrice, quantity, reorderLevel
- `updateProductSchema` - جميع الحقول optional
- `updatePriceSchema` - newPrice, reason
- `productQuerySchema` - pagination, filters, search
- `inventoryOperationSchema` - quantity, reference, notes

### Category DTOs:
- `createCategorySchema` - name, parentId, description
- `updateCategorySchema` - جميع الحقول optional

---

## ✨ Features المطلوبة:

✅ Soft Delete + Restore
✅ Pagination, Sorting, Filtering, Search
✅ Full Validation (Zod)
✅ Stock Tracking (كل حركة = سجل)
✅ Price History (تتبع التغييرات)
✅ Hierarchical Categories (فئات وفئات فرعية)
✅ Low Stock Alerts
✅ Barcode Support
✅ Cost Analysis
✅ Reorder Suggestions

---

## 🎯 معايير النجاح:

✅ سجل StockMovements لكل طرح أو إضافة مخزون
✅ سجل PriceHistory لكل تغيير سعر
✅ وزن (quantity) لا يذهب تحت الصفر
✅ costPrice < sellingPrice (validation)
✅ جميع 45+ endpoints تعمل
✅ test-products-api.sh بـ 40+ اختبار (100% SUCCESS)

---

## 🔨 الخطوات:

1. تحديث `prisma/schema.prisma` (4 جداول + علاقات)
2. إنشاء Interfaces
3. إنشاء DTOs (Zod schemas)
4. إنشاء Response DTOs
5. إنشاء Repositories (3)
6. إنشاء Services (3)
7. إنشاء Controllers (2)
8. إنشاء Routes
9. ربط في `app.ts`
10. إنشاء `test-products-api.sh`
11. التحقق من 100% نجاح الاختبارات

---

## ⚠️ نقاط مهمة جداً:

⚠️ الكمية ≥ 0 فقط (تحقق قبل البيع)
⚠️ كل حركة مخزون = سجل (لا تحديثات مباشرة)
⚠️ التسعير: costPrice < sellingPrice
⚠️ الفئات: منع الحلقات في parentId
⚠️ Reference: كل حركة يجب لها reference واضح
⚠️ Authorization: التحقق من FEATURE_TYPES.PRODUCTS

---

## 📚 المرجع الكامل:

**اقرأ CLAUDE.md بالكامل للحصول على:**
- شرح العمارة الكاملة
- نمط Suppliers Module (اتبع نفسه)
- أمثلة عملية
- معالجة الأخطاء المعيارية
- قائمة الأوامر

---

## 🚀 جاهز للبدء؟

ابدأ بإنشاء الـ 4 جداول في `prisma/schema.prisma` ثم اتبع نفس pattern من Suppliers Module!
