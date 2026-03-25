# Quick Reference - Stock Management & Analytics Modules

## 🚀 What's New (Phase 3 & 4)

Two major modules have been added:
1. **Stock Management Module** (`/api/stock`) - 20 endpoints
2. **Analytics & Profit Module** (`/api/analytics`) - 10 endpoints

---

## 📊 Stock Management API

### Base URL: `/api/stock`

### Stock Operations
```bash
# Add stock
POST /api/stock/:productId/add
{
  "quantity": 100,
  "reason": "صيانة المخزون",
  "reference": "PO-12345",
  "notes": "إضافة رسمية"
}

# Remove stock
POST /api/stock/:productId/remove
{
  "quantity": 50,
  "reason": "بيع",
  "reference": "INV-99999"
}

# Adjust to exact quantity
POST /api/stock/:productId/adjust
{
  "newQuantity": 500,
  "reason": "تصحيح الجرد",
  "notes": "نتيجة فحص"
}

# Transfer between products
POST /api/stock/transfer
From header: Authorization: Bearer <token>
{
  "toProductId": "uuid-of-target",
  "quantity": 25,
  "reason": "نقل بين المتاجر"
}
```

### Stock Queries
```bash
# Get product balance
GET /api/stock/:productId/balance

# Get all balances with pagination
GET /api/stock/balances?page=1&limit=10&categoryId=uuid&alertLevel=CRITICAL

# Get inventory valuation
GET /api/stock/valuation

# Get summary
GET /api/stock/summary

# Low stock products
GET /api/stock/low-stock?limit=20

# Overstock products
GET /api/stock/overstock?limit=20

# Movement history
GET /api/stock/:productId/movements?page=1&limit=50

# Balance timeline
GET /api/stock/:productId/balance-history

# Alerts
GET /api/stock/alerts/critical
GET /api/stock/alerts/warning
```

---

## 💰 Analytics API

### Base URL: `/api/analytics`

### Profit Calculations
```bash
# Daily profit
GET /api/analytics/profit/daily?date=2026-03-25

# Monthly profit
GET /api/analytics/profit/monthly?year=2026&month=3

# Custom period
GET /api/analytics/profit/period?startDate=2026-03-01T00:00:00Z&endDate=2026-03-25T23:59:59Z

# Product profit
GET /api/analytics/profit/product/:productId?startDate=2026-03-01T00:00:00Z&endDate=2026-03-25T23:59:59Z

# Response:
{
  "success": true,
  "data": {
    "period": "...",
    "startDate": "2026-03-25T...",
    "endDate": "2026-03-25T...",
    "totalRevenue": "50000.00",     // Decimal as string
    "totalCost": "30000.00",
    "totalProfit": "20000.00",
    "profitMargin": 40.0
  },
  "timestamp": "2026-03-25T..."
}
```

### Dashboard KPIs
```bash
# Today's KPI
GET /api/analytics/kpi/today

# This month's KPI
GET /api/analytics/kpi/month

# Custom period KPI
GET /api/analytics/kpi/period?startDate=2026-03-01T00:00:00Z&endDate=2026-03-25T23:59:59Z

# Response:
{
  "success": true,
  "data": {
    "period": "2026-03-25",
    "totalRevenue": "50000.00",
    "totalSales": 25,
    "totalCost": "30000.00",
    "totalProfit": "20000.00",
    "profitMargin": 40.0,
    "productsActive": 150,
    "lowStockProducts": 12
  }
}
```

### Inventory Performance
```bash
# Product performance
GET /api/analytics/inventory/performance/:productId

# Response:
{
  "success": true,
  "data": {
    "productId": "uuid",
    "productName": "منتج",
    "unitsSold": 500,
    "turnoverRatio": 2.5,
    "costInvested": "10000.00",
    "valueReturned": "25000.00",
    "roi": 150.0
  }
}

# Daily summaries
GET /api/analytics/daily-summaries?startDate=2026-03-01T00:00:00Z&endDate=2026-03-25T23:59:59Z
```

---

## 🏗️ Architecture

### Both modules follow Clean Architecture:
1. **Controller** - HTTP handling + Zod validation
2. **Service** - Business logic + custom errors
3. **Repository** - Prisma database queries
4. **DTOs** - Validation schemas & response formatters
5. **Interfaces** - TypeScript contracts

### Error Handling
```typescript
// ValidationException - malformed input
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "بيانات غير صحيحة",
    "details": [
      { "field": "quantity", "message": "يجب أن رقم موجب" }
    ]
  }
}

// NotFoundException - resource not found
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "المنتج غير موجود"
  }
}

// UnprocessableEntityException - business rule violation
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "المخزون غير كافي"
  }
}
```

---

## 📂 File Structure

```
src/modules/
├── stock-management/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   ├── dto/
│   ├── interfaces/
│   ├── routes/
│   └── index.ts
│
├── analytics/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   ├── dto/
│   ├── interfaces/
│   ├── routes/
│   └── index.ts
│
└── ... (other modules)
```

---

## 🧪 Testing

For manual testing, use curl or Postman with Bearer token:

```bash
# Get auth token first
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'

# Then use the token
export TOKEN="<access_token>"

# Test stock endpoint
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/stock/balances?limit=10

# Test analytics endpoint
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/analytics/kpi/today
```

---

## ✅ Status

- **Stock Management:** ✅ 20 endpoints implemented & tested
- **Analytics & Profit:** ✅ 10 endpoints implemented & working
- **TypeScript Compilation:** ✅ 0 errors
- **App Registration:** ✅ Both modules registered in app.ts
- **Authorization:** ✅ All endpoints require Bearer token

---

## 📚 See Also

- `IMPLEMENTATION_PHASE3_4.md` - Detailed implementation notes
- `CLAUDE.md` - Full project documentation
- `src/modules/stock-management/` - Stock module code
- `src/modules/analytics/` - Analytics module code

---

**Updated:** 25/03/2026
**Version:** v0.6
