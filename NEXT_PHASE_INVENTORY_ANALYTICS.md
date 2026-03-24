# 📊 المرحلة القادمة - تحليلات المخزون والأرباح

**التاريخ:** 24/03/2026
**الحالة:** 🚀 جاهزة للتنفيذ
**النسخة:** Phase 3 (Inventory Analytics & Profit Analysis)

---

## 🎯 الهدف

إضافة نظام شامل لـ:
1. **تحليلات المخزون** - تقارير الحركات والأرصدة
2. **تحليلات الأرباح والخسائر** - الإيرادات والتكاليف
3. **الإحصائيات والتقارير** - معلومات اقتصادية شاملة

---

## 📋 المتطلبات

### الجداول الموجودة (في قاعدة البيانات)
```
✅ products              # المنتجات مع الأسعار
✅ stock_movements       # حركات المخزون (PURCHASE/SALE/RETURN/ADJUSTMENT)
✅ product_price_history # تاريخ تغيير الأسعار
✅ categories            # الفئات
✅ sales                 # المبيعات
✅ sale_items            # تفاصيل المبيعات
✅ suppliers             # الموردين
✅ purchase_orders       # أوامر الشراء
✅ purchase_order_items  # تفاصيل أوامر الشراء
```

### الجداول المطلوب التحقق منها
```
⚠️ sales (يجب التأكد من وجودها مع الحقول الصحيحة)
⚠️ sale_items
⚠️ daily_summaries (قد تحتاج توليد ديناميكي)
```

---

## 🏗️ البنية المعمارية

### المتوقع من الوحدات الجديدة

```
src/modules/
├── inventory-analytics/        # تحليلات المخزون
│   ├── controller/
│   │   ├── InventoryAnalyticsController.ts
│   │   └── index.ts
│   ├── service/
│   │   ├── InventoryAnalyticsService.ts
│   │   ├── StockAnalyticsService.ts
│   │   └── index.ts
│   ├── repository/
│   │   ├── InventoryAnalyticsRepository.ts
│   │   └── index.ts
│   ├── dto/
│   │   ├── analytics.dto.ts
│   │   └── index.ts
│   ├── interfaces/
│   │   ├── IAnalytics.ts
│   │   ├── IAnalyticsRepository.ts
│   │   ├── IAnalyticsService.ts
│   │   └── index.ts
│   ├── routes/
│   │   ├── analyticsRoutes.ts
│   │   └── index.ts
│   └── index.ts
│
└── profit-analysis/           # تحليلات الأرباح
    ├── controller/
    │   ├── ProfitController.ts
    │   └── index.ts
    ├── service/
    │   ├── ProfitAnalysisService.ts
    │   ├── RevenueService.ts
    │   ├── CostService.ts
    │   └── index.ts
    ├── repository/
    │   ├── ProfitRepository.ts
    │   └── index.ts
    ├── dto/
    │   ├── profit.dto.ts
    │   └── index.ts
    ├── interfaces/
    │   ├── IProfit.ts
    │   ├── IProfitRepository.ts
    │   ├── IProfitService.ts
    │   └── index.ts
    ├── routes/
    │   ├── profitRoutes.ts
    │   └── index.ts
    └── index.ts
```

---

## 📊 الـ Endpoints المطلوبة

### الفئة الأولى: تحليلات المخزون (10 endpoints)

```typescript
// GET /api/analytics/inventory

// 1. ملخص المخزون الحالي
GET /api/analytics/inventory/summary
Response: {
  totalProducts: number,
  activeProducts: number,
  inactiveProducts: number,
  totalValue: decimal,      // تكلفة الشراء * الكمية
  totalSalesValue: decimal, // سعر البيع * الكمية
  lowStockCount: number,
  overstockCount: number
}

// 2. تقرير الحركات حسب النوع
GET /api/analytics/inventory/movements-by-type
Query: { startDate?: string, endDate?: string }
Response: {
  PURCHASE: { quantity: number, value: decimal, count: number },
  SALE: { quantity: number, value: decimal, count: number },
  RETURN: { quantity: number, value: decimal, count: number },
  ADJUSTMENT: { quantity: number, value: decimal, count: number },
  DAMAGE: { quantity: number, value: decimal, count: number },
  TRANSFER: { quantity: number, value: decimal, count: number }
}

// 3. المنتجات قليلة المخزون
GET /api/analytics/inventory/low-stock?limit=20
Response: {
  products: [
    {
      id: string,
      code: string,
      name: string,
      currentStock: number,
      minStock: number,
      gap: number,
      category: string,
      sellingPrice: decimal
    }
  ]
}

// 4. المنتجات بالمخزون الزائد
GET /api/analytics/inventory/overstock?limit=20
Response: {
  products: [
    {
      id: string,
      code: string,
      name: string,
      currentStock: number,
      maxStock: number,
      excess: number,
      category: string,
      value: decimal
    }
  ]
}

// 5. دوران المخزون حسب الفئة
GET /api/analytics/inventory/turnover-by-category?period=month
Response: {
  categories: [
    {
      id: string,
      name: string,
      totalSold: number,
      averageStock: number,
      turnoverRate: decimal,
      daysInventory: number
    }
  ]
}

// 6. الحركات خلال فترة زمنية
GET /api/analytics/inventory/movements-timeline?startDate=...&endDate=...
Response: {
  daily: [
    {
      date: string,
      in: number,      // المشتريات والعودات
      out: number,     // المبيعات
      adjustments: number,
      netChange: number
    }
  ]
}

// 7. أداء الفئات
GET /api/analytics/inventory/category-performance?sortBy=revenue
Response: {
  categories: [
    {
      id: string,
      name: string,
      productCount: number,
      totalValue: decimal,
      totalSoldValue: decimal,
      profitMargin: decimal,
      averagePrice: decimal
    }
  ]
}

// 8. تنبيهات المخزون
GET /api/analytics/inventory/alerts
Response: {
  lowStock: number,
  overstock: number,
  expiringSoon: number,
  slowMoving: number,
  alerts: [
    {
      type: 'LOW_STOCK' | 'OVERSTOCK' | 'SLOW_MOVING',
      productId: string,
      productName: string,
      currentValue: number,
      threshold: number,
      severity: 'LOW' | 'MEDIUM' | 'HIGH'
    }
  ]
}

// 9. الحركات ببطء (Slow Moving Products)
GET /api/analytics/inventory/slow-moving?days=30
Response: {
  products: [
    {
      id: string,
      name: string,
      lastMovementDate: string,
      daysNoActivity: number,
      currentStock: number,
      value: decimal,
      recommendation: string
    }
  ]
}

// 10. توقعات المخزون
GET /api/analytics/inventory/forecast?days=30
Response: {
  forecast: [
    {
      date: string,
      predictedInbound: number,
      predictedOutbound: number,
      projectedStock: number,
      confidence: decimal
    }
  ]
}
```

---

### الفئة الثانية: تحليلات الأرباح (12 endpoint)

```typescript
// GET /api/analytics/profit

// 1. ملخص الأرباح اليومي
GET /api/analytics/profit/daily-summary?date=YYYY-MM-DD
Response: {
  date: string,
  totalRevenue: decimal,      // إجمالي المبيعات
  totalCost: decimal,         // تكلفة البضاعة المباعة
  totalExpenses: decimal,     // نفقات أخرى (من جدول expenses)
  grossProfit: decimal,       // الإيراد - تكلفة البضاعة
  netProfit: decimal,         // الإيراد - كل النفقات
  profitMargin: decimal,      // %
  transactionCount: number,
  averageTransactionValue: decimal
}

// 2. ملخص الأرباح الشهري
GET /api/analytics/profit/monthly-summary?month=2026-03
Response: {
  month: string,
  totalRevenue: decimal,
  totalCost: decimal,
  totalExpenses: decimal,
  grossProfit: decimal,
  netProfit: decimal,
  profitMargin: decimal,
  dayCount: number,
  averageDailyProfit: decimal
}

// 3. الأرباح حسب الفئة
GET /api/analytics/profit/by-category?startDate=...&endDate=...
Response: {
  categories: [
    {
      id: string,
      name: string,
      unitsSold: number,
      revenue: decimal,
      cost: decimal,
      profit: decimal,
      profitMargin: decimal,
      topProduct: string
    }
  ]
}

// 4. الأرباح حسب المنتج
GET /api/analytics/profit/by-product?limit=50&sortBy=profit
Response: {
  products: [
    {
      id: string,
      code: string,
      name: string,
      category: string,
      unitsSold: number,
      revenue: decimal,
      cost: decimal,
      profit: decimal,
      profitMargin: decimal,
      averagePrice: decimal
    }
  ]
}

// 5. مقارنة فترات زمنية
GET /api/analytics/profit/comparison?period1=2026-02&period2=2026-03
Response: {
  period1: {
    revenue: decimal,
    profit: decimal,
    margin: decimal,
    count: number
  },
  period2: {
    revenue: decimal,
    profit: decimal,
    margin: decimal,
    count: number
  },
  change: {
    revenueChange: decimal,
    revenueChangePercent: decimal,
    profitChange: decimal,
    marginChange: decimal
  }
}

// 6. أفضل منتجات من حيث الربح
GET /api/analytics/profit/top-products?limit=10&metric=profit
Response: {
  products: [
    {
      rank: number,
      id: string,
      name: string,
      unitsSold: number,
      revenue: decimal,
      profit: decimal,
      profitMargin: decimal
    }
  ]
}

// 7. تحليل الأسعار والأرباح
GET /api/analytics/profit/price-analysis?categoryId=...
Response: {
  analysis: [
    {
      productId: string,
      productName: string,
      costPrice: decimal,
      sellingPrice: decimal,
      profitPerUnit: decimal,
      profitMargin: decimal,
      priceHistory: [
        { date: string, price: decimal, change: decimal }
      ],
      recommendation: string
    }
  ]
}

// 8. تقرير النقدية (Cash Flow)
GET /api/analytics/profit/cash-flow?month=2026-03
Response: {
  inflows: [
    { date: string, amount: decimal, source: string }
  ],
  outflows: [
    { date: string, amount: decimal, category: string }
  ],
  netFlow: decimal,
  dailyBalance: [
    { date: string, balance: decimal }
  ]
}

// 9. تحليل المنتجات غير الرابحة
GET /api/analytics/profit/unprofitable-products
Response: {
  products: [
    {
      id: string,
      name: string,
      costPrice: decimal,
      sellingPrice: decimal,
      lossPerUnit: decimal,
      unitsSoldRecently: number,
      totalLoss: decimal,
      recommendation: string
    }
  ]
}

// 10. الإحصائيات العامة
GET /api/analytics/profit/statistics?startDate=...&endDate=...
Response: {
  totalRevenue: decimal,
  averageRevenue: decimal,
  maxRevenue: decimal,
  minRevenue: decimal,
  totalProfit: decimal,
  averageProfit: decimal,
  profitMargin: decimal,
  revenueStdDev: decimal,
  volatility: decimal
}

// 11. التوقعات والاتجاهات
GET /api/analytics/profit/forecast?days=30
Response: {
  forecast: [
    {
      date: string,
      projectedRevenue: decimal,
      projectedCost: decimal,
      projectedProfit: decimal,
      confidence: decimal
    }
  ],
  trend: 'INCREASING' | 'DECREASING' | 'STABLE'
}

// 12. تقرير شامل
GET /api/analytics/profit/detailed-report?startDate=...&endDate=...&format=json
Response: {
  period: { startDate: string, endDate: string },
  summary: { ... },
  byCategory: [ ... ],
  byProduct: [ ... ],
  byDate: [ ... ],
  topMetrics: [ ... ],
  bottomMetrics: [ ... ],
  alerts: [ ... ]
}
```

---

### الفئة الثالثة: الإحصائيات العامة (8 endpoints)

```typescript
// GET /api/analytics/statistics

// 1. لوحة المعلومات الرئيسية
GET /api/analytics/dashboard
Response: {
  today: {
    revenue: decimal,
    profit: decimal,
    transactions: number,
    items: number
  },
  thisMonth: {
    revenue: decimal,
    profit: decimal,
    margin: decimal
  },
  thisYear: {
    revenue: decimal,
    profit: decimal,
    margin: decimal
  },
  inventory: {
    totalValue: decimal,
    lowStockAlerts: number,
    overstockAlerts: number
  }
}

// 2. مؤشرات الأداء الرئيسية (KPIs)
GET /api/analytics/kpis?period=month
Response: {
  kpis: [
    {
      name: 'Daily Average Sale',
      value: decimal,
      trend: 'UP' | 'DOWN',
      change: decimal,
      icon: string
    },
    // ... more KPIs
  ]
}

// 3. تحليل العملاء
GET /api/analytics/customer-analysis
Response: {
  totalCustomers: number,
  activeCustomers: number,
  totalSpent: decimal,
  averageSpent: decimal,
  topCustomers: [ ... ],
  debtorsSummary: { ... }
}

// 4. تحليل الموردين
GET /api/analytics/supplier-analysis
Response: {
  totalSuppliers: number,
  activeSuppliers: number,
  totalPurchased: decimal,
  averageDeliveryTime: number,
  topSuppliers: [ ... ],
  supplierBalances: [ ... ]
}

// 5. مقارنة السنوات
GET /api/analytics/year-comparison?year1=2025&year2=2026
Response: {
  comparison: [
    { month: string, year2025: decimal, year2026: decimal, change: decimal }
  ],
  summary: { ... }
}

// 6. تحليل الديون
GET /api/analytics/debt-analysis
Response: {
  totalDebt: decimal,
  overdue: decimal,
  pending: decimal,
  paid: decimal,
  debtorsByAmount: [ ... ],
  collectionRate: decimal
}

// 7. كفاءة الموارد
GET /api/analytics/resource-efficiency
Response: {
  inventory: {
    turnoverRatio: decimal,
    holdingCost: decimal,
    efficiency: decimal
  },
  warehouse: {
    utilization: decimal,
    wastedSpace: decimal
  },
  labor: {
    transactionsPerEmployee: number
  }
}

// 8. تقرير شامل للتصدير
GET /api/analytics/export-report?format=pdf&period=month
Response: {
  url: string,  // URL للتنزيل
  fileName: string,
  fileSize: number,
  format: 'pdf' | 'excel' | 'csv'
}
```

---

## 🗂️ البيانات المطلوب استخراجها

### من جدول `stock_movements`
```sql
SELECT
  type,
  DATE(createdAt) as date,
  COUNT(*) as count,
  SUM(quantity) as total_qty,
  SUM(quantity * unitPrice) as total_value
FROM stock_movements
GROUP BY type, DATE(createdAt)
ORDER BY date DESC
```

### من جدول `sales` و `sale_items`
```sql
SELECT
  DATE(sa.createdAt) as date,
  COUNT(DISTINCT sa.id) as transaction_count,
  SUM(si.quantity) as items_sold,
  SUM(si.total) as revenue,
  SUM(si.quantity * p.costPrice) as cost
FROM sales sa
JOIN sale_items si ON sa.id = si.saleId
JOIN products p ON si.productId = p.id
GROUP BY DATE(sa.createdAt)
```

### من جدول `products` و `product_price_history`
```sql
SELECT
  p.id,
  p.name,
  pph.oldPrice as cost,
  pph.newPrice as sellPrice,
  (pph.newPrice - pph.oldPrice) as profit_per_unit,
  SUM(sm.quantity) as units_sold
FROM products p
JOIN product_price_history pph ON p.id = pph.productId
JOIN stock_movements sm ON p.id = sm.productId
WHERE sm.type = 'SALE'
GROUP BY p.id
```

---

## 🎯 خطوات التنفيذ

### المرحلة 1: تحليلات المخزون (الأسبوع 1)
- [ ] إنشاء `InventoryAnalyticsRepository`
- [ ] إنشاء `InventoryAnalyticsService`
- [ ] إنشاء `InventoryAnalyticsController`
- [ ] تنفيذ 10 endpoints
- [ ] اختبار شامل

### المرحلة 2: تحليلات الأرباح (الأسبوع 2)
- [ ] إنشاء `ProfitRepository`
- [ ] إنشاء `ProfitAnalysisService`
- [ ] إنشاء `RevenueService` و `CostService`
- [ ] إنشاء `ProfitController`
- [ ] تنفيذ 12 endpoints
- [ ] اختبار شامل

### المرحلة 3: الإحصائيات العامة (الأسبوع 3)
- [ ] إنشاء `StatisticsService`
- [ ] تنفيذ 8 endpoints
- [ ] ربط جميع الأنواع في لوحة المعلومات

---

## 📊 نماذج البيانات (DTOs)

### InventoryAnalytics
```typescript
interface IInventorySummary {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  totalValue: Decimal;
  totalSalesValue: Decimal;
  lowStockCount: number;
  overstockCount: number;
}

interface IMovementByType {
  type: StockMovementType;
  quantity: number;
  value: Decimal;
  count: number;
}

interface ILowStockProduct {
  id: string;
  code: string;
  name: string;
  currentStock: number;
  minStock: number;
  gap: number;
  category: string;
  sellingPrice: Decimal;
}
```

### ProfitAnalysis
```typescript
interface IDailySummary {
  date: string;
  totalRevenue: Decimal;
  totalCost: Decimal;
  totalExpenses: Decimal;
  grossProfit: Decimal;
  netProfit: Decimal;
  profitMargin: Decimal;
  transactionCount: number;
}

interface ICategoryProfit {
  id: string;
  name: string;
  unitsSold: number;
  revenue: Decimal;
  cost: Decimal;
  profit: Decimal;
  profitMargin: Decimal;
  topProduct: string;
}

interface IProductProfit {
  id: string;
  code: string;
  name: string;
  category: string;
  unitsSold: number;
  revenue: Decimal;
  cost: Decimal;
  profit: Decimal;
  profitMargin: Decimal;
  averagePrice: Decimal;
}
```

---

## 🔗 التكامل مع الموجود

### مع وحدة المنتجات
```typescript
// استخدام ProductRepository للحصول على:
- getAllProducts() للمخزون الكامل
- getBalance() لرصيد المنتج
- getPriceHistory() لتاريخ الأسعار

// استخدام CategoryRepository للحصول على:
- getWithProducts() للإحصائيات حسب الفئة
```

### مع وحدة الموردين
```typescript
// استخدام SupplierRepository للحصول على:
- getBalance() لرصيد المورد
- getStatistics() للإحصائيات
```

### مع قاعدة البيانات المباشرة
```typescript
// الوصول المباشر عبر Prisma لـ:
- stock_movements (الحركات)
- sales و sale_items (المبيعات)
- product_price_history (تاريخ الأسعار)
```

---

## ⚠️ الاعتبارات التقنية

### الأداء
```
- استخدام Prisma Raw Queries للاستعلامات المعقدة
- تجميع البيانات في الـ Service layer
- مقابل caching للنتائج الثقيلة
- Pagination للنتائج الكبيرة
```

### الأمان
```
- التحقق من الصلاحيات (Permissions)
- تصفية البيانات حسب المستخدم إن لزم
- logging لجميع العمليات
- معالجة safe للتواريخ والأرقام
```

### الحسابات المالية
```
- استخدام Decimal دائماً (ليس Float)
- التعامل الحذر مع الكسور العشرية
- التحقق من الدقة بـ 2 أو 4 أرقام عشرية
- توثيق صيغ الحسابات
```

---

## 📋 قائمة الفحص قبل البدء

- [ ] تحديث CLAUDE.md بالمعلومات الجديدة
- [ ] التحقق من جداول قاعدة البيانات (خاصة `sales` و `sale_items`)
- [ ] إضافة indexes إذا لزم الأمر
- [ ] إنشاء query builders في Repository
- [ ] تصميم الـ DTOs
- [ ] كتابة الاختبارات قبل الكود (TDD)

---

## 🚀 الخطوات الأولى

### 1. إنشاء ملفات الـ Interfaces
```bash
mkdir -p server/src/modules/inventory-analytics/{controller,service,repository,dto,interfaces,routes}
mkdir -p server/src/modules/profit-analysis/{controller,service,repository,dto,interfaces,routes}

# إنشاء الـ Interfaces الأساسية
touch server/src/modules/inventory-analytics/interfaces/{IAnalytics,IAnalyticsRepository,IAnalyticsService}.ts
touch server/src/modules/profit-analysis/interfaces/{IProfit,IProfitRepository,IProfitService}.ts
```

### 2. إنشاء Repository Classes
```bash
# استعلام البيانات من قاعدة البيانات
touch server/src/modules/inventory-analytics/repository/InventoryAnalyticsRepository.ts
touch server/src/modules/profit-analysis/repository/ProfitRepository.ts
```

### 3. تطوير الخدمات
```bash
# المنطق التجاري والحسابات
touch server/src/modules/inventory-analytics/service/InventoryAnalyticsService.ts
touch server/src/modules/profit-analysis/service/ProfitAnalysisService.ts
```

---

## 📚 الموارد المرجعية

### الملفات الموجودة التي ستحتاج إليها
```
✅ server/prisma/schema.prisma       # قاعدة البيانات
✅ server/src/modules/products/      # منطق المنتجات
✅ server/src/modules/suppliers/     # منطق الموردين
✅ server/src/shared/exceptions/     # معالجة الأخطاء
✅ server/src/shared/dto/ResponseDto

✅ CLAUDE.md                         # التوثيق الرئيسي
✅ IMPLEMENTATION_STATUS.md          # حالة التنفيذ
```

### الأمثلة الموجودة
```
📍 SupplierRepository  → نمط استعلام Prisma
📍 SupplierService     → نمط المنطق التجاري
📍 SupplierController  → نمط معالجة الطلبات
📍 test-suppliers-api.sh → نمط الاختبارات
```

---

## 🎯 معايير النجاح

✅ **عند الانتهاء يجب أن يكون:**
- [ ] 20+ endpoint مُختبرة وتعمل بنجاح
- [ ] جميع الحسابات المالية دقيقة
- [ ] الأداء مقبول (استجابة < 1 ثانية للاستعلامات)
- [ ] معالجة أخطاء شاملة
- [ ] توثيق كامل
- [ ] اختبارات شاملة (90%+ coverage)

---

## 📞 ملاحظات مهمة

### الفروقات بين الـ Endpoints
- **Inventory Analytics**: تركز على الحركات والأرصدة والتنبيهات
- **Profit Analysis**: تركز على الإيرادات والتكاليف والأرباح
- **Statistics**: تركز على الـ KPIs والمقارنات والتقارير

### التكامل مع الموجود
- سيتم استخدام نفس أنماط Repository/Service/Controller
- سيتم استخدام نفس نظام معالجة الأخطاء
- سيتم استخدام نفس نظام الـ DTO والتحقق

### المرحلة القادمة بعد هذه
- **Customers Module** - إدارة العملاء والديون
- **Sales Module** - تسجيل المبيعات والعوائد
- **Reports Module** - التقارير الشاملة

---

**تم الإعداد في:** 24/03/2026
**للتشغيل من قِبل:** أي agent أو مطور
**الحالة:** 🚀 جاهز للتنفيذ الفوري
