# أمثلة عملية للتطبيق 🚀

## الجزء الأول: إدارة الموردين (Suppliers)

### مثال 1: إضافة مورد جديد

```sql
INSERT INTO suppliers (name, contact_person, phone, email, address, city, payment_terms, credit_limit, average_delivery_days)
VALUES (
    'شركة الواحة للتجارة',
    'محمد علي',
    '0661234567',
    'info@oasis.dz',
    'شارع النيل، الجزائر',
    'الجزائر',
    'Net 30',
    5000000,
    5
);
```

### مثال 2: تعيين أسعار الموردين

```sql
-- سعر منتج معين من مورد معين
INSERT INTO supplier_prices (supplier_id, product_id, price, min_quantity, max_quantity)
VALUES (
    (SELECT id FROM suppliers WHERE name = 'شركة الواحة للتجارة'),
    (SELECT id FROM products WHERE name = 'كيس شاي'),
    250,  -- سعر الوحدة
    10,   -- الحد الأدنى
    1000  -- الحد الأقصى
);
```

### مثال 3: إنشاء طلب شراء

```sql
-- خطوة 1: إنشاء طلب الشراء الرئيسي
WITH new_po AS (
    INSERT INTO purchase_orders (
        po_number,
        supplier_id,
        expected_delivery_date,
        subtotal,
        total,
        status,
        created_by_id
    ) VALUES (
        'PO-' || TO_CHAR(NOW(), 'YYYY-MM-DD-HH24MI'),
        (SELECT id FROM suppliers WHERE name = 'شركة الواحة للتجارة'),
        NOW() + INTERVAL '5 days',
        10000,
        10300,
        'PENDING',
        (SELECT id FROM users WHERE username = 'admin')
    )
    RETURNING id
)
-- خطوة 2: إضافة تفاصيل الطلب
INSERT INTO purchase_order_items (purchase_order_id, product_id, quantity_ordered, unit_price, total)
SELECT 
    (SELECT id FROM new_po),
    p.id,
    100,
    250,
    25000
FROM products p
WHERE p.name = 'كيس شاي'
UNION ALL
SELECT
    (SELECT id FROM new_po),
    p.id,
    50,
    1500,
    75000
FROM products p
WHERE p.name = 'القهوة المحمصة';
```

### مثال 4: استقبال البضاعة

```sql
-- تحديث كمية المستقبلة
UPDATE purchase_order_items
SET quantity_received = 100
WHERE purchase_order_id = (SELECT id FROM purchase_orders WHERE po_number = 'PO-2024-01-15')
AND product_id = (SELECT id FROM products WHERE name = 'كيس شاي');

-- تحديث حالة الطلب
UPDATE purchase_orders
SET status = 'RECEIVED',
    actual_delivery_date = NOW()
WHERE id = (SELECT id FROM purchase_orders WHERE po_number = 'PO-2024-01-15');

-- تسجيل حركة المخزون
INSERT INTO stock_movements (product_id, type, quantity, previous_stock, new_stock, reason, reference, created_by_id)
SELECT
    poi.product_id,
    'PURCHASE',
    poi.quantity_received,
    p.current_stock,
    p.current_stock + poi.quantity_received,
    'استقبال من المورد',
    po.po_number,
    (SELECT id FROM users WHERE username = 'admin')
FROM purchase_order_items poi
JOIN products p ON poi.product_id = p.id
JOIN purchase_orders po ON poi.purchase_order_id = po.id
WHERE po.po_number = 'PO-2024-01-15';
```

### مثال 5: فاتورة من المورد

```sql
INSERT INTO supplier_invoices (
    invoice_number,
    supplier_id,
    purchase_order_id,
    invoice_date,
    due_date,
    subtotal,
    tax_amount,
    total,
    remaining_amount,
    status
)
VALUES (
    'INV-SUPPLIER-001',
    (SELECT id FROM suppliers WHERE name = 'شركة الواحة للتجارة'),
    (SELECT id FROM purchase_orders WHERE po_number = 'PO-2024-01-15'),
    NOW(),
    NOW() + INTERVAL '30 days',
    100000,
    10000,
    110000,
    110000,
    'UNPAID'
);
```

### مثال 6: دفع فاتورة المورد

```sql
-- تسجيل دفعة
INSERT INTO supplier_payments (supplier_invoice_id, amount, payment_method, reference_number)
VALUES (
    (SELECT id FROM supplier_invoices WHERE invoice_number = 'INV-SUPPLIER-001'),
    110000,
    'TRANSFER',
    'BANK-TRANSFER-12345'
);

-- تحديث حالة الفاتورة
UPDATE supplier_invoices
SET paid_amount = 110000,
    remaining_amount = 0,
    status = 'PAID'
WHERE invoice_number = 'INV-SUPPLIER-001';

-- تحديث ديون المورد
UPDATE suppliers
SET total_debt = total_debt - 110000
WHERE name = 'شركة الواحة للتجارة';
```

---

## الجزء الثاني: إرجاع العملاء (Customer Returns)

### مثال 1: طلب إرجاع جديد

```sql
-- العميل يريد إرجاع منتج
INSERT INTO customer_returns (
    return_number,
    sale_id,
    customer_id,
    return_date,
    return_method,
    initiated_by_id,
    status,
    notes
)
VALUES (
    'RET-' || TO_CHAR(NOW(), 'YYYY-MM-DD-HH24MI'),
    (SELECT id FROM sales WHERE invoice_number = 'INV-001'),
    (SELECT id FROM customers WHERE phone = '0661234567'),
    NOW(),
    'CUSTOMER_INITIATED',
    (SELECT id FROM users WHERE username = 'admin'),
    'PENDING',
    'المنتج التالف الذي اشتراه الأمس'
);
```

### مثال 2: تفاصيل الإرجاع

```sql
INSERT INTO customer_return_items (
    customer_return_id,
    sale_item_id,
    product_id,
    quantity_returned,
    original_unit_price,
    refund_amount,
    return_reason_id,
    condition,
    notes
)
SELECT
    cr.id,
    si.id,
    p.id,
    1,  -- كمية الإرجاع
    si.unit_price,
    si.unit_price * 1,  -- مبلغ استرجاع المال
    (SELECT id FROM return_reasons WHERE name = 'عيب في المنتج'),
    'DEFECTIVE',
    'المنتج لا يعمل بشكل صحيح'
FROM customer_returns cr
JOIN sales s ON cr.sale_id = s.id
JOIN sale_items si ON s.id = si.sale_id
JOIN products p ON si.product_id = p.id
WHERE cr.return_number LIKE 'RET-%' 
AND cr.sale_id = (SELECT id FROM sales WHERE invoice_number = 'INV-001')
AND p.name = 'الجهاز المرجع';
```

### مثال 3: الموافقة على الإرجاع

```sql
-- الموافقة على الإرجاع
UPDATE customer_returns
SET status = 'APPROVED',
    approved_date = NOW(),
    approved_by_id = (SELECT id FROM users WHERE username = 'admin'),
    refund_type = 'FULL',
    refund_amount = (SELECT SUM(refund_amount) FROM customer_return_items WHERE customer_return_id = cr.id)
FROM customer_returns cr
WHERE cr.return_number LIKE 'RET-2024%';
```

### مثال 4: معالجة استرجاع المال

```sql
-- إنشاء عملية استرجاع المال
INSERT INTO refunds (
    customer_return_id,
    customer_id,
    amount,
    refund_method,
    status,
    processed_date,
    reference_number,
    processed_by_id
)
SELECT
    cr.id,
    cr.customer_id,
    cr.refund_amount,
    'CASH',  -- أو 'WALLET', 'TRANSFER', 'STORE_CREDIT'
    'COMPLETED',
    NOW(),
    'REFUND-' || TO_CHAR(NOW(), 'YYYY-MM-DD-HH24MI'),
    (SELECT id FROM users WHERE username = 'admin')
FROM customer_returns cr
WHERE cr.return_number LIKE 'RET-2024%'
AND cr.status = 'APPROVED';
```

### مثال 5: تسجيل حركة المخزون للإرجاع

```sql
-- إعادة المنتج إلى المخزون
INSERT INTO stock_movements (
    product_id,
    type,
    quantity,
    previous_stock,
    new_stock,
    reason,
    reference,
    customer_return_id,
    created_by_id
)
SELECT
    cri.product_id,
    'RETURN',
    cri.quantity_returned,
    p.current_stock,
    p.current_stock + cri.quantity_returned,
    'إرجاع من العميل - ' || rr.name,
    cr.return_number,
    cr.id,
    (SELECT id FROM users WHERE username = 'admin')
FROM customer_return_items cri
JOIN customer_returns cr ON cri.customer_return_id = cr.id
JOIN products p ON cri.product_id = p.id
JOIN return_reasons rr ON cri.return_reason_id = rr.id
WHERE cr.status = 'APPROVED';
```

---

## الجزء الثالث: إرجاع الموردين (Supplier Returns)

### مثال 1: إرجاع منتجات معيبة للمورد

```sql
-- إنشاء طلب إرجاع
INSERT INTO supplier_returns (
    return_number,
    supplier_id,
    purchase_order_id,
    return_date,
    expected_credit_date,
    reason,
    status,
    created_by_id
)
VALUES (
    'SRET-' || TO_CHAR(NOW(), 'YYYY-MM-DD-HH24MI'),
    (SELECT id FROM suppliers WHERE name = 'شركة الواحة للتجارة'),
    (SELECT id FROM purchase_orders WHERE po_number = 'PO-2024-01-15'),
    NOW(),
    NOW() + INTERVAL '7 days',
    'منتجات معيبة في الشحنة',
    'PENDING',
    (SELECT id FROM users WHERE username = 'admin')
);

-- إضافة تفاصيل الإرجاع
INSERT INTO supplier_return_items (
    supplier_return_id,
    product_id,
    quantity_returned,
    unit_price,
    credit_amount,
    reason,
    notes
)
SELECT
    sr.id,
    p.id,
    10,  -- 10 وحدات معيبة
    250,
    2500,  -- 10 * 250
    'DEFECTIVE',
    'الحزم التالفة من الشحنة الأخيرة'
FROM supplier_returns sr
JOIN products p ON p.name = 'كيس شاي'
WHERE sr.return_number LIKE 'SRET-%';
```

### مثال 2: استقبال الائتمان من المورد

```sql
-- تحديث حالة الإرجاع
UPDATE supplier_returns
SET status = 'CREDITED',
    actual_credit_date = NOW(),
    total_credit_amount = 2500
WHERE return_number LIKE 'SRET-2024%';

-- تحديث رصيد المورد
UPDATE suppliers
SET total_debt = total_debt - 2500
WHERE id = (SELECT supplier_id FROM supplier_returns WHERE return_number LIKE 'SRET-2024%' LIMIT 1);
```

---

## التقارير والإحصائيات 📊

### تقرير: أفضل الموردين بحسب الإنفاق

```sql
SELECT 
    s.name as supplier_name,
    COUNT(po.id) as total_orders,
    SUM(po.total) as total_spent,
    AVG(EXTRACT(EPOCH FROM (po.actual_delivery_date - po.order_date))/86400)::INTEGER as avg_delivery_days,
    s.average_delivery_days as recorded_delivery_days
FROM suppliers s
LEFT JOIN purchase_orders po ON s.id = po.supplier_id AND po.status = 'RECEIVED'
WHERE s.is_active = true
GROUP BY s.id, s.name, s.average_delivery_days
ORDER BY total_spent DESC
LIMIT 10;
```

### تقرير: المستحقات المتأخرة للموردين

```sql
SELECT 
    s.name as supplier_name,
    si.invoice_number,
    si.invoice_date,
    si.due_date,
    si.total,
    si.paid_amount,
    si.remaining_amount,
    (NOW() - si.due_date)::INTEGER as days_overdue
FROM supplier_invoices si
JOIN suppliers s ON si.supplier_id = s.id
WHERE si.status != 'PAID'
AND si.due_date < NOW()
ORDER BY days_overdue DESC;
```

### تقرير: معدل الإرجاع حسب المنتج

```sql
SELECT 
    p.name as product_name,
    COUNT(DISTINCT si.sale_id) as total_sold,
    COUNT(DISTINCT cr.id) as total_returned,
    ROUND(100.0 * COUNT(DISTINCT cr.id) / NULLIF(COUNT(DISTINCT si.sale_id), 0), 2) as return_rate_percent,
    STRING_AGG(DISTINCT rr.name, ', ') as return_reasons
FROM products p
LEFT JOIN sale_items si ON p.id = si.product_id
LEFT JOIN customer_return_items cri ON p.id = cri.product_id
LEFT JOIN customer_returns cr ON cri.customer_return_id = cr.id AND cr.status = 'APPROVED'
LEFT JOIN return_reasons rr ON cri.return_reason_id = rr.id
GROUP BY p.id, p.name
HAVING COUNT(DISTINCT si.sale_id) > 0
ORDER BY return_rate_percent DESC;
```

### تقرير: إحصائيات الإرجاع الشهرية

```sql
SELECT 
    DATE_TRUNC('month', cr.return_date)::DATE as month,
    COUNT(DISTINCT cr.id) as total_returns,
    COUNT(DISTINCT cr.customer_id) as unique_customers,
    SUM(cr.refund_amount) as total_refunded,
    COUNT(CASE WHEN cr.status = 'APPROVED' THEN 1 END) as approved_returns,
    COUNT(CASE WHEN cr.status = 'REJECTED' THEN 1 END) as rejected_returns,
    ROUND(100.0 * COUNT(CASE WHEN cr.status = 'APPROVED' THEN 1 END) / NULLIF(COUNT(*), 0), 2) as approval_rate_percent
FROM customer_returns cr
GROUP BY DATE_TRUNC('month', cr.return_date)
ORDER BY month DESC;
```

---

## API Endpoints المقترحة 🔌

### Suppliers API
```
POST   /api/suppliers                 - إنشاء مورد
GET    /api/suppliers                 - قائمة الموردين
GET    /api/suppliers/:id             - تفاصيل مورد
PUT    /api/suppliers/:id             - تحديث مورد
DELETE /api/suppliers/:id             - حذف مورد

GET    /api/suppliers/:id/prices      - أسعار المورد
POST   /api/suppliers/:id/prices      - إضافة سعر
```

### Purchase Orders API
```
POST   /api/purchase-orders           - إنشاء طلب
GET    /api/purchase-orders           - قائمة الطلبات
GET    /api/purchase-orders/:id       - تفاصيل الطلب
PUT    /api/purchase-orders/:id       - تحديث الطلب
POST   /api/purchase-orders/:id/receive - استقبال البضاعة
```

### Customer Returns API
```
POST   /api/customer-returns          - إنشاء إرجاع
GET    /api/customer-returns          - قائمة الإرجاعات
GET    /api/customer-returns/:id      - تفاصيل الإرجاع
PUT    /api/customer-returns/:id      - تحديث الإرجاع
POST   /api/customer-returns/:id/approve - الموافقة على الإرجاع
POST   /api/customer-returns/:id/reject  - رفض الإرجاع
POST   /api/customer-returns/:id/refund  - معالجة استرجاع المال
```

### Reports API
```
GET    /api/reports/supplier-performance   - أداء الموردين
GET    /api/reports/return-statistics      - إحصائيات الإرجاع
GET    /api/reports/product-return-rate    - معدل إرجاع المنتجات
GET    /api/reports/overdue-payments       - الدفعات المتأخرة
```

---

## نصائح المزامنة الأوفلاين ☑️

عند العمل بدون انترنت، تأكد من:

1. **حفظ طلبات الشراء محلياً**: قبل المزامنة يجب حفظ رقم PO محلي
2. **تسجيل حركات المخزون**: كل عملية استقبال تحتاج على تسجيل محلي
3. **مزامنة عند الاتصال**: عند الاتصال بالانترنت، مزامنة كل البيانات المعلقة

```javascript
// مثال على البنية
const syncQueue = [
    {
        entity_type: 'PURCHASE_ORDER',
        action: 'CREATE',
        data: {...},
        local_id: 'LOCAL-PO-001',
        status: 'PENDING'
    }
];
```

---

**آخر تحديث**: 2024
