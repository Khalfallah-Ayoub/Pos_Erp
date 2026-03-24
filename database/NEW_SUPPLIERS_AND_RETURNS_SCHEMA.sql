-- ============================================================================
-- Howchat - Suppliers and Returns System Extensions
-- PostgreSQL Database Schema
-- ============================================================================

-- =============================================================================
-- SUPPLIERS SYSTEM (نظام الموردين)
-- =============================================================================

-- 1. Suppliers Table
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    
    -- Address and Location
    address TEXT,
    city VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Financial Terms
    payment_terms VARCHAR(255),  -- e.g., "Net 30", "COD", "2/10 Net 30"
    credit_limit DECIMAL(12, 2),
    total_debt DECIMAL(12, 2) DEFAULT 0,
    average_delivery_days INTEGER,
    
    -- Notes and Status
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id)
);

CREATE INDEX idx_suppliers_name ON suppliers(name);
CREATE INDEX idx_suppliers_is_active ON suppliers(is_active);
CREATE INDEX idx_suppliers_city ON suppliers(city);

-- 2. Supplier Prices Table (Price variation per supplier)
CREATE TABLE supplier_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    
    price DECIMAL(10, 2) NOT NULL,
    min_quantity INTEGER DEFAULT 1,
    max_quantity INTEGER,
    currency VARCHAR(10) DEFAULT 'DZD',
    
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by_id UUID REFERENCES users(id),
    
    UNIQUE(supplier_id, product_id)
);

CREATE INDEX idx_supplier_prices_supplier_id ON supplier_prices(supplier_id);
CREATE INDEX idx_supplier_prices_product_id ON supplier_prices(product_id);

-- 3. Purchase Orders Table
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expected_delivery_date TIMESTAMP,
    actual_delivery_date TIMESTAMP,
    
    subtotal DECIMAL(12, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    shipping_cost DECIMAL(10, 2) DEFAULT 0,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(12, 2) NOT NULL,
    
    status VARCHAR(50) DEFAULT 'PENDING',  -- PENDING, ORDERED, PARTIALLY_RECEIVED, RECEIVED, CANCELLED
    payment_status VARCHAR(50) DEFAULT 'UNPAID',  -- UNPAID, PARTIALLY_PAID, PAID
    
    notes TEXT,
    created_by_id UUID NOT NULL REFERENCES users(id),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_purchase_orders_supplier_id ON purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_payment_status ON purchase_orders(payment_status);
CREATE INDEX idx_purchase_orders_order_date ON purchase_orders(order_date);

-- 4. Purchase Order Items
CREATE TABLE purchase_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    
    quantity_ordered INTEGER NOT NULL,
    quantity_received INTEGER DEFAULT 0,
    unit_price DECIMAL(10, 2) NOT NULL,
    total DECIMAL(12, 2) NOT NULL,
    
    notes TEXT
);

CREATE INDEX idx_purchase_order_items_po_id ON purchase_order_items(purchase_order_id);
CREATE INDEX idx_purchase_order_items_product_id ON purchase_order_items(product_id);

-- 5. Supplier Invoices
CREATE TABLE supplier_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    purchase_order_id UUID REFERENCES purchase_orders(id),
    
    invoice_date TIMESTAMP NOT NULL,
    due_date TIMESTAMP,
    received_date TIMESTAMP,
    
    subtotal DECIMAL(12, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    shipping_cost DECIMAL(10, 2) DEFAULT 0,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(12, 2) NOT NULL,
    
    paid_amount DECIMAL(12, 2) DEFAULT 0,
    remaining_amount DECIMAL(12, 2) NOT NULL,
    
    status VARCHAR(50) DEFAULT 'UNPAID',  -- UNPAID, PARTIALLY_PAID, PAID, CANCELLED
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id)
);

CREATE INDEX idx_supplier_invoices_supplier_id ON supplier_invoices(supplier_id);
CREATE INDEX idx_supplier_invoices_status ON supplier_invoices(status);
CREATE INDEX idx_supplier_invoices_invoice_date ON supplier_invoices(invoice_date);
CREATE INDEX idx_supplier_invoices_due_date ON supplier_invoices(due_date);

-- 6. Supplier Payments
CREATE TABLE supplier_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_invoice_id UUID NOT NULL REFERENCES supplier_invoices(id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,  -- CASH, TRANSFER, CHEQUE, CARD
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    reference_number VARCHAR(100),
    notes TEXT,
    
    approved_by_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_supplier_payments_invoice_id ON supplier_payments(supplier_invoice_id);
CREATE INDEX idx_supplier_payments_payment_date ON supplier_payments(payment_date);

-- =============================================================================
-- CUSTOMER RETURNS SYSTEM (نظام إرجاع العملاء)
-- =============================================================================

-- 1. Return Reasons
CREATE TABLE return_reasons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),  -- QUALITY, DAMAGE, EXPIRED, WRONG_ITEM, CUSTOMER_CHANGE_MIND, OTHER
    is_refundable BOOLEAN DEFAULT TRUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Customer Returns
CREATE TABLE customer_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    return_number VARCHAR(50) UNIQUE NOT NULL,
    
    sale_id UUID NOT NULL REFERENCES sales(id),
    customer_id UUID NOT NULL REFERENCES customers(id),
    
    return_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_date TIMESTAMP,
    
    status VARCHAR(50) DEFAULT 'PENDING',  -- PENDING, APPROVED, REFUNDED, REJECTED, CANCELLED
    
    return_method VARCHAR(50),  -- CUSTOMER_INITIATED, STORE_INITIATED, WARRANTY_CLAIM
    initiated_by_id UUID REFERENCES users(id),
    
    refund_type VARCHAR(50),  -- FULL, PARTIAL
    refund_amount DECIMAL(12, 2),
    
    approved_by_id UUID REFERENCES users(id),
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customer_returns_sale_id ON customer_returns(sale_id);
CREATE INDEX idx_customer_returns_customer_id ON customer_returns(customer_id);
CREATE INDEX idx_customer_returns_status ON customer_returns(status);
CREATE INDEX idx_customer_returns_return_date ON customer_returns(return_date);

-- 3. Customer Return Items
CREATE TABLE customer_return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_return_id UUID NOT NULL REFERENCES customer_returns(id) ON DELETE CASCADE,
    sale_item_id UUID REFERENCES sale_items(id),
    product_id UUID NOT NULL REFERENCES products(id),
    
    quantity_returned INTEGER NOT NULL,
    original_unit_price DECIMAL(10, 2) NOT NULL,
    refund_amount DECIMAL(12, 2) NOT NULL,
    
    return_reason_id UUID REFERENCES return_reasons(id),
    condition VARCHAR(50),  -- GOOD, DAMAGED, EXPIRED, DEFECTIVE, OTHER
    
    notes TEXT
);

CREATE INDEX idx_customer_return_items_return_id ON customer_return_items(customer_return_id);
CREATE INDEX idx_customer_return_items_product_id ON customer_return_items(product_id);

-- 4. Refunds Management
CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_return_id UUID NOT NULL REFERENCES customer_returns(id),
    customer_id UUID NOT NULL REFERENCES customers(id),
    
    amount DECIMAL(12, 2) NOT NULL,
    refund_method VARCHAR(50),  -- CASH, WALLET, TRANSFER, STORE_CREDIT
    
    status VARCHAR(50) DEFAULT 'PENDING',  -- PENDING, COMPLETED, FAILED, CANCELLED
    processed_date TIMESTAMP,
    
    reference_number VARCHAR(100),
    notes TEXT,
    
    processed_by_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_refunds_customer_return_id ON refunds(customer_return_id);
CREATE INDEX idx_refunds_customer_id ON refunds(customer_id);
CREATE INDEX idx_refunds_status ON refunds(status);

-- =============================================================================
-- SUPPLIER RETURNS SYSTEM (نظام إرجاع الموردين)
-- =============================================================================

-- 1. Supplier Returns
CREATE TABLE supplier_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    return_number VARCHAR(50) UNIQUE NOT NULL,
    
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    purchase_order_id UUID REFERENCES purchase_orders(id),
    
    return_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expected_credit_date TIMESTAMP,
    actual_credit_date TIMESTAMP,
    
    status VARCHAR(50) DEFAULT 'PENDING',  -- PENDING, SHIPPED, RECEIVED, CREDITED, REJECTED
    
    reason VARCHAR(255),  -- Reason for return (defective, overstock, etc.)
    notes TEXT,
    
    total_credit_amount DECIMAL(12, 2) DEFAULT 0,
    
    created_by_id UUID NOT NULL REFERENCES users(id),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_supplier_returns_supplier_id ON supplier_returns(supplier_id);
CREATE INDEX idx_supplier_returns_status ON supplier_returns(status);
CREATE INDEX idx_supplier_returns_return_date ON supplier_returns(return_date);

-- 2. Supplier Return Items
CREATE TABLE supplier_return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_return_id UUID NOT NULL REFERENCES supplier_returns(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    
    quantity_returned INTEGER NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    credit_amount DECIMAL(12, 2) NOT NULL,
    
    reason VARCHAR(255),  -- DEFECTIVE, EXPIRED, OVERSTOCK, DAMAGED, OTHER
    notes TEXT
);

CREATE INDEX idx_supplier_return_items_return_id ON supplier_return_items(supplier_return_id);
CREATE INDEX idx_supplier_return_items_product_id ON supplier_return_items(product_id);

-- =============================================================================
-- EXTEND EXISTING TABLES
-- =============================================================================

-- Add supplier reference to products (optional - for preferred supplier)
ALTER TABLE products ADD COLUMN preferred_supplier_id UUID REFERENCES suppliers(id);
ALTER TABLE products ADD COLUMN lead_time_days INTEGER;

-- Add return tracking to stock_movements
ALTER TABLE stock_movements ADD COLUMN customer_return_id UUID REFERENCES customer_returns(id);
ALTER TABLE stock_movements ADD COLUMN supplier_return_id UUID REFERENCES supplier_returns(id);

-- Add customer wallet/credit for refunds
ALTER TABLE customers ADD COLUMN wallet_balance DECIMAL(12, 2) DEFAULT 0;
ALTER TABLE customers ADD COLUMN store_credit DECIMAL(12, 2) DEFAULT 0;

-- =============================================================================
-- TRIGGERS for updated_at
-- =============================================================================

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_supplier_prices_updated_at BEFORE UPDATE ON supplier_prices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON purchase_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_supplier_invoices_updated_at BEFORE UPDATE ON supplier_invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_returns_updated_at BEFORE UPDATE ON customer_returns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_refunds_updated_at BEFORE UPDATE ON refunds FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_supplier_returns_updated_at BEFORE UPDATE ON supplier_returns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_return_reasons_updated_at BEFORE UPDATE ON return_reasons FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- INITIAL DATA
-- =============================================================================

-- Insert default return reasons
INSERT INTO return_reasons (name, category, is_refundable, description) VALUES
('عيب في المنتج', 'QUALITY', true, 'المنتج به عيب وغير صالح للاستخدام'),
('المنتج تالف', 'DAMAGE', true, 'المنتج وصل تالفاً'),
('انتهاء الصلاحية', 'EXPIRED', true, 'المنتج انتهت صلاحيته'),
('منتج خاطئ', 'WRONG_ITEM', true, 'تم إرسال منتج مختلف'),
('تغيير الرأي', 'CUSTOMER_CHANGE_MIND', true, 'العميل غير رأيه'),
('أخرى', 'OTHER', false, 'سبب آخر');

-- =============================================================================
-- HELPFUL VIEWS
-- =============================================================================

-- View: Top Suppliers by purchase amount
CREATE VIEW top_suppliers_by_purchases AS
SELECT 
    s.id,
    s.name,
    COUNT(po.id) as total_orders,
    SUM(po.total) as total_spent,
    AVG(EXTRACT(EPOCH FROM (po.actual_delivery_date - po.order_date))/86400) as avg_delivery_days
FROM suppliers s
LEFT JOIN purchase_orders po ON s.id = po.supplier_id AND po.status = 'RECEIVED'
WHERE s.is_active = true
GROUP BY s.id, s.name
ORDER BY total_spent DESC;

-- View: Pending Supplier Payments
CREATE VIEW pending_supplier_payments AS
SELECT 
    s.id,
    s.name,
    SUM(si.remaining_amount) as total_due,
    COUNT(DISTINCT si.id) as invoice_count,
    MAX(si.due_date) as oldest_due_date
FROM suppliers s
JOIN supplier_invoices si ON s.id = si.supplier_id
WHERE si.status != 'PAID'
GROUP BY s.id, s.name
ORDER BY total_due DESC;

-- View: Return Statistics
CREATE VIEW return_statistics AS
SELECT 
    DATE_TRUNC('month', cr.return_date)::DATE as month,
    COUNT(DISTINCT cr.id) as total_returns,
    COUNT(DISTINCT cr.customer_id) as unique_customers,
    SUM(cr.refund_amount) as total_refunded,
    COUNT(CASE WHEN cr.status = 'APPROVED' THEN 1 END) as approved_returns,
    COUNT(CASE WHEN cr.status = 'REJECTED' THEN 1 END) as rejected_returns
FROM customer_returns cr
GROUP BY DATE_TRUNC('month', cr.return_date)
ORDER BY month DESC;

-- View: Product Return Rate
CREATE VIEW product_return_rate AS
SELECT 
    p.id,
    p.name,
    COUNT(DISTINCT si.sale_id) as total_sold,
    COUNT(DISTINCT cri.customer_return_id) as total_returned,
    ROUND(100.0 * COUNT(DISTINCT cri.customer_return_id) / NULLIF(COUNT(DISTINCT si.sale_id), 0), 2) as return_rate_percent
FROM products p
LEFT JOIN sale_items si ON p.id = si.product_id
LEFT JOIN customer_return_items cri ON p.id = cri.product_id
GROUP BY p.id, p.name
HAVING COUNT(DISTINCT si.sale_id) > 0
ORDER BY return_rate_percent DESC;
