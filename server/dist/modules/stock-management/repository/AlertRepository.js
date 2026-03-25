"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertRepository = void 0;
const interfaces_1 = require("../interfaces");
/**
 * Alert Repository - التنبيهات والتحذيرات
 * معالجة تنبيهات المخزون المنخفض وغيرها
 */
class AlertRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * توليد جميع التنبيهات للمنتجات
     */
    async generateAlerts() {
        const products = await this.prisma.product.findMany({
            where: { deletedAt: null },
        });
        const alerts = [];
        for (const product of products) {
            const alert = this.generateAlertForProduct(product);
            if (alert) {
                alerts.push(alert);
            }
        }
        return alerts;
    }
    /**
     * احصل على التنبيهات الحرجة فقط
     */
    async getCriticalAlerts() {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                currentStock: { lte: 0 },
            },
        });
        return products.map(p => ({
            productId: p.id,
            productName: p.name,
            currentStock: p.currentStock,
            minStock: p.minStock,
            maxStock: p.maxStock,
            level: interfaces_1.AlertLevel.CRITICAL,
            message: `المنتج "${p.name}" نفد من المخزون تماماً`,
            suggestedAction: 'أعد طلب من المورد فوراً',
            createdAt: new Date(),
        }));
    }
    /**
     * احصل على تنبيهات التحذير
     */
    async getWarningAlerts() {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                currentStock: { gt: 0 }, // Will be fixed in query
            },
        });
        return products
            .filter(p => p.currentStock > 0 && p.currentStock <= p.minStock)
            .map(p => {
            const daysToStockout = this.estimateDaysToStockout(p.currentStock, p.minStock);
            return {
                productId: p.id,
                productName: p.name,
                currentStock: p.currentStock,
                minStock: p.minStock,
                maxStock: p.maxStock,
                level: interfaces_1.AlertLevel.WARNING,
                message: `المنتج "${p.name}" قريب من الحد الأدنى`,
                daysToStockout,
                suggestedAction: 'يُنصح بإعادة الطلب',
                createdAt: new Date(),
            };
        });
    }
    /**
     * احصل على تنبيهات الإفراط في المخزون
     */
    async getOverstockAlerts() {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                maxStock: { not: null },
            },
        });
        return products
            .filter(p => p.maxStock && p.currentStock > p.maxStock)
            .map(p => ({
            productId: p.id,
            productName: p.name,
            currentStock: p.currentStock,
            minStock: p.minStock,
            maxStock: p.maxStock,
            level: interfaces_1.AlertLevel.OVERSTOCK,
            message: `المنتج "${p.name}" يتجاوز الحد الأقصى للمخزون`,
            suggestedAction: 'قلل الطلب أو قم بترويج المنتج',
            createdAt: new Date(),
        }));
    }
    /**
     * احصل على التنبيهات لمنتج محدد
     */
    async getAlerts(productId) {
        const allAlerts = await this.generateAlerts();
        if (productId) {
            return allAlerts.filter(a => a.productId === productId);
        }
        return allAlerts;
    }
    // ==================== HELPERS ====================
    generateAlertForProduct(product) {
        if (product.currentStock <= 0) {
            return {
                productId: product.id,
                productName: product.name,
                currentStock: product.currentStock,
                minStock: product.minStock,
                maxStock: product.maxStock,
                level: interfaces_1.AlertLevel.CRITICAL,
                message: `المنتج "${product.name}" نفد من المخزون`,
                suggestedAction: 'أعد الطلب فوراً',
                createdAt: new Date(),
            };
        }
        if (product.currentStock <= product.minStock) {
            return {
                productId: product.id,
                productName: product.name,
                currentStock: product.currentStock,
                minStock: product.minStock,
                maxStock: product.maxStock,
                level: interfaces_1.AlertLevel.WARNING,
                message: `المنتج "${product.name}" قريب من الحد الأدنى`,
                daysToStockout: this.estimateDaysToStockout(product.currentStock, product.minStock),
                suggestedAction: 'يُنصح بإعادة الطلب',
                createdAt: new Date(),
            };
        }
        if (product.maxStock && product.currentStock > product.maxStock) {
            return {
                productId: product.id,
                productName: product.name,
                currentStock: product.currentStock,
                minStock: product.minStock,
                maxStock: product.maxStock,
                level: interfaces_1.AlertLevel.OVERSTOCK,
                message: `المنتج "${product.name}" يتجاوز الحد الأقصى`,
                suggestedAction: 'قلل الطلب',
                createdAt: new Date(),
            };
        }
        return null;
    }
    estimateDaysToStockout(current, min) {
        // Rough estimate: assume 10 units sold per day (can be improved)
        const dailySaleRate = 10;
        return Math.ceil(current / dailySaleRate);
    }
}
exports.AlertRepository = AlertRepository;
//# sourceMappingURL=AlertRepository.js.map