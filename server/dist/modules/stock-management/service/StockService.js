"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockService = exports.InvalidQuantityError = exports.InsufficientStockError = exports.ProductNotFoundError = void 0;
/**
 * Custom Exceptions
 */
class ProductNotFoundError extends Error {
    constructor(id) {
        super(`المنتج برقم ${id} غير موجود`);
    }
}
exports.ProductNotFoundError = ProductNotFoundError;
class InsufficientStockError extends Error {
    constructor(productName, needed, available) {
        super(`المخزون غير كافي للمنتج "${productName}": لديك ${available} وتحتاج ${needed}`);
    }
}
exports.InsufficientStockError = InsufficientStockError;
class InvalidQuantityError extends Error {
    constructor(message) {
        super(message);
    }
}
exports.InvalidQuantityError = InvalidQuantityError;
/**
 * Stock Service - منطق الأعمال
 */
class StockService {
    stockRepository;
    movementRepository;
    alertRepository;
    notificationService;
    userRepository;
    constructor(stockRepository, movementRepository, alertRepository, notificationService, userRepository) {
        this.stockRepository = stockRepository;
        this.movementRepository = movementRepository;
        this.alertRepository = alertRepository;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }
    /**
     * إضافة مخزون
     */
    async addStock(productId, quantity, reason, reference, notes, userId) {
        if (quantity <= 0) {
            throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
        }
        // سجل الحركة
        const movement = await this.movementRepository.recordMovement({
            productId,
            type: 'ADD',
            quantity,
            reason,
            reference,
            notes,
            createdById: userId,
        });
        // تحديث رصيد المنتج (يتم في المستودع)
        await this.stockRepository.updateBalance(productId, movement.newStock);
        // Send notification to admins (fire-and-forget)
        if (this.notificationService && this.userRepository) {
            setImmediate(async () => {
                try {
                    const admins = await this.userRepository.findByRole('ADMIN');
                    for (const admin of admins) {
                        await this.notificationService.createAndSend({
                            userId: admin.id,
                            type: 'STOCK_ADDED',
                            title: '📊 مخزون جديد',
                            body: `تمت إضافة ${quantity} وحدة جديدة - الرصيد الحالي: ${movement.newStock}`,
                            data: {
                                productId,
                                quantity,
                                newStock: movement.newStock,
                                reason,
                                reference,
                            },
                        });
                    }
                }
                catch (error) {
                    console.error('Failed to send stock notification:', error);
                }
            });
        }
        return movement;
    }
    /**
     * إنقاص المخزون
     */
    async removeStock(productId, quantity, reason, reference, notes, userId) {
        if (quantity <= 0) {
            throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
        }
        // تحقق من الرصيد الكافي
        const balance = await this.stockRepository.getBalance(productId);
        if (balance.currentStock < quantity) {
            throw new InsufficientStockError(balance.product.name, quantity, balance.currentStock);
        }
        // سجل الحركة (سالبة)
        const movement = await this.movementRepository.recordMovement({
            productId,
            type: 'REMOVE',
            quantity: -quantity, // سالب
            reason,
            reference,
            notes,
            createdById: userId,
        });
        return movement;
    }
    /**
     * تصحيح المخزون لكمية محددة
     */
    async adjustStock(productId, newQuantity, reason, notes, userId) {
        if (newQuantity < 0) {
            throw new InvalidQuantityError('الكمية الجديدة يجب أن تكون 0 أو أكثر');
        }
        const balance = await this.stockRepository.getBalance(productId);
        const difference = newQuantity - balance.currentStock;
        // سجل الحركة
        const movement = await this.movementRepository.recordMovement({
            productId,
            type: 'ADJUSTMENT',
            quantity: difference,
            reason,
            notes,
            createdById: userId,
        });
        return movement;
    }
    /**
     * نقل المخزون بين المنتجات
     */
    async transferStock(fromProductId, toProductId, quantity, reason, userId) {
        if (quantity <= 0) {
            throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
        }
        // تحقق من المنتج المصدر
        const fromBalance = await this.stockRepository.getBalance(fromProductId);
        if (fromBalance.currentStock < quantity) {
            throw new InsufficientStockError(fromBalance.product.name, quantity, fromBalance.currentStock);
        }
        // تحقق من المنتج المقصد
        const toBalance = await this.stockRepository.getBalance(toProductId);
        // سجل الحركات
        const refNumber = `TRANSFER-${Date.now()}`;
        // إنقاص من المصدر
        await this.movementRepository.recordMovement({
            productId: fromProductId,
            type: 'TRANSFER',
            quantity: -quantity,
            reason,
            reference: refNumber,
            createdById: userId,
        });
        // إضافة للمقصد
        await this.movementRepository.recordMovement({
            productId: toProductId,
            type: 'TRANSFER',
            quantity,
            reason,
            reference: refNumber,
            createdById: userId,
        });
    }
    /**
     * احصل على رصيد منتج
     */
    async getBalance(productId) {
        return this.stockRepository.getBalance(productId);
    }
    /**
     * احصل على أرصدة متعددة
     */
    async getBalances(options) {
        return this.stockRepository.getBalances(options);
    }
    /**
     * قيمة المخزون الإجمالية
     */
    async getValuation() {
        return this.stockRepository.getValuation();
    }
    /**
     * ملخص المخزون
     */
    async getSummary() {
        return this.stockRepository.getSummary();
    }
    /**
     * المنتجات ذات المخزون المنخفض
     */
    async getLowStockProducts(limit) {
        return this.stockRepository.getLowStockProducts(limit);
    }
    /**
     * المنتجات ذات الإفراط في المخزون
     */
    async getOverstockProducts(limit) {
        return this.stockRepository.getOverstockProducts(limit);
    }
    /**
     * المنتجات حسب الفئة
     */
    async getByCategory(categoryId) {
        return this.stockRepository.getByCategory(categoryId);
    }
    /**
     * احصل على الحركات
     */
    async getMovements(options) {
        return this.movementRepository.getMovements(options);
    }
    /**
     * احصل على حركات منتج
     */
    async getMovementsByProduct(productId, limit) {
        return this.movementRepository.getMovementsByProduct(productId, limit);
    }
    /**
     * احصل على حركات حسب النوع
     */
    async getMovementsByType(type, limit) {
        return this.movementRepository.getMovementsByType(type, limit);
    }
    /**
     * سجل التوازن عبر الزمن
     */
    async getBalanceHistory(productId) {
        return this.movementRepository.getBalanceHistory(productId);
    }
    /**
     * سجل التدقيق الكامل
     */
    async getAuditTrail(startDate, endDate) {
        return this.movementRepository.getAuditTrail(startDate, endDate);
    }
    /**
     * توليد التنبيهات
     */
    async generateAlerts() {
        return this.alertRepository.generateAlerts();
    }
    /**
     * التنبيهات الحرجة
     */
    async getCriticalAlerts() {
        return this.alertRepository.getCriticalAlerts();
    }
    /**
     * تنبيهات التحذير
     */
    async getWarningAlerts() {
        return this.alertRepository.getWarningAlerts();
    }
    /**
     * تنبيهات الإفراط في المخزون
     */
    async getOverstockAlerts() {
        return this.alertRepository.getOverstockAlerts();
    }
}
exports.StockService = StockService;
//# sourceMappingURL=StockService.js.map