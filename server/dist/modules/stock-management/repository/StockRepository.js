"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
const interfaces_1 = require("../interfaces");
/**
 * Stock Repository - Data Access Layer
 * معالجة جميع استعلامات المخزون والأرصدة
 */
class StockRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * احصل على رصيد منتج واحد
     */
    async getBalance(productId) {
        const product = await this.prisma.product.findUniqueOrThrow({
            where: { id: productId },
            include: { category: true },
        });
        if (!product) {
            throw new Error(`Product ${productId} not found`);
        }
        const value = new library_1.Decimal(product.currentStock).times(product.costPrice);
        const alertLevel = this.calculateAlertLevel(product.currentStock, product.minStock, product.maxStock);
        return {
            productId: product.id,
            product: {
                id: product.id,
                name: product.name,
                code: product.code || '',
                costPrice: product.costPrice,
                sellingPrice: product.sellingPrice,
                unit: product.unit,
            },
            currentStock: product.currentStock,
            minStock: product.minStock,
            maxStock: product.maxStock,
            alertLevel,
            value,
        };
    }
    /**
     * احصل على أرصدة جميع المنتجات مع التصفية والترقيم
     */
    async getBalances(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            deletedAt: null,
            ...(options?.categoryId && { categoryId: options.categoryId }),
            ...(options?.search && {
                OR: [
                    { name: { contains: options.search, mode: 'insensitive' } },
                    { code: { contains: options.search, mode: 'insensitive' } },
                ],
            }),
        };
        const [products, total] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: limit,
                include: { category: true },
                orderBy: this.getOrderBy(options?.sortBy || 'name', options?.sortOrder || 'asc'),
            }),
            this.prisma.product.count({ where }),
        ]);
        const balances = products.map(p => {
            const alertLevel = this.calculateAlertLevel(p.currentStock, p.minStock, p.maxStock);
            const value = new library_1.Decimal(p.currentStock).times(p.costPrice);
            return {
                productId: p.id,
                product: {
                    id: p.id,
                    name: p.name,
                    code: p.code || '',
                    costPrice: p.costPrice,
                    sellingPrice: p.sellingPrice,
                    unit: p.unit,
                },
                currentStock: p.currentStock,
                minStock: p.minStock,
                maxStock: p.maxStock,
                alertLevel,
                value,
            };
        });
        // Filter by alert level if specified
        let filtered = balances;
        if (options?.alertLevel) {
            filtered = balances.filter(b => b.alertLevel === options.alertLevel);
        }
        return {
            balances: filtered.slice(0, limit),
            total: filtered.length,
            pagination: {
                page,
                limit,
                total: filtered.length,
                totalPages: Math.ceil(filtered.length / limit),
            },
        };
    }
    /**
     * الحصول على قيمة المخزون الإجمالية
     */
    async getValuation() {
        const products = await this.prisma.product.findMany({
            where: { deletedAt: null },
            include: { category: true },
        });
        const byCategory = [];
        let totalValue = new library_1.Decimal(0);
        let totalItems = 0;
        // Group by category
        const grouped = new Map();
        for (const product of products) {
            const categoryId = product.categoryId || 'uncategorized';
            if (!grouped.has(categoryId)) {
                grouped.set(categoryId, []);
            }
            grouped.get(categoryId).push(product);
        }
        // Calculate per category
        for (const [categoryId, prods] of grouped.entries()) {
            let categoryValue = new library_1.Decimal(0);
            let categoryItems = 0;
            for (const p of prods) {
                const value = new library_1.Decimal(p.currentStock).times(p.costPrice);
                categoryValue = categoryValue.plus(value);
                categoryItems += p.currentStock;
                totalValue = totalValue.plus(value);
                totalItems += p.currentStock;
            }
            byCategory.push({
                categoryId,
                categoryName: prods[0]?.category?.name || 'بدون فئة',
                totalItems: categoryItems,
                totalValue: categoryValue,
                percentage: totalItems > 0 ? (categoryItems / totalItems) * 100 : 0,
            });
        }
        // Top products by value
        const topProducts = products
            .map(p => ({
            productId: p.id,
            productName: p.name,
            code: p.code,
            quantity: p.currentStock,
            value: new library_1.Decimal(p.currentStock).times(p.costPrice),
        }))
            .sort((a, b) => Number(b.value.minus(a.value)))
            .slice(0, 10);
        // Low value products
        const lowValueProducts = products
            .filter(p => p.currentStock > 0)
            .map(p => ({
            productId: p.id,
            productName: p.name,
            quantity: p.currentStock,
            value: new library_1.Decimal(p.currentStock).times(p.costPrice),
        }))
            .sort((a, b) => Number(a.value.minus(b.value)))
            .slice(0, 10);
        return {
            totalItems,
            totalValue,
            byCategory,
            topProducts,
            lowValueProducts,
        };
    }
    /**
     * ملخص المخزون
     */
    async getSummary() {
        const [total, active, valuation] = await Promise.all([
            this.prisma.product.count({ where: { deletedAt: null } }),
            this.prisma.product.count({ where: { isActive: true, deletedAt: null } }),
            this.getValuation(),
        ]);
        return {
            total,
            active,
            lowStock: 0,
            overstock: 0,
            totalValue: valuation.totalValue,
            byCategory: valuation.byCategory.map(c => ({
                categoryName: c.categoryName,
                count: c.totalItems,
                value: c.totalValue,
            })),
        };
    }
    /**
     * المنتجات ذات المخزون المنخفض
     */
    async getLowStockProducts(limit = 20) {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                currentStock: {
                    lte: this.prisma.product.fields.minStock, // This will need fix
                },
            },
            take: limit,
            include: { category: true },
        });
        return products.map(p => {
            const value = new library_1.Decimal(p.currentStock).times(p.costPrice);
            return {
                productId: p.id,
                product: {
                    id: p.id,
                    name: p.name,
                    code: p.code || '',
                    costPrice: p.costPrice,
                    sellingPrice: p.sellingPrice,
                    unit: p.unit,
                },
                currentStock: p.currentStock,
                minStock: p.minStock,
                maxStock: p.maxStock,
                alertLevel: interfaces_1.AlertLevel.CRITICAL,
                value,
            };
        });
    }
    /**
     * المنتجات ذات المخزون الزائد
     */
    async getOverstockProducts(limit = 20) {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                maxStock: { not: null },
                currentStock: {
                    gt: 0, // Will compare with maxStock
                },
            },
            take: limit,
            include: { category: true },
        });
        return products.map(p => {
            const value = new library_1.Decimal(p.currentStock).times(p.costPrice);
            return {
                productId: p.id,
                product: {
                    id: p.id,
                    name: p.name,
                    code: p.code || '',
                    costPrice: p.costPrice,
                    sellingPrice: p.sellingPrice,
                    unit: p.unit,
                },
                currentStock: p.currentStock,
                minStock: p.minStock,
                maxStock: p.maxStock,
                alertLevel: interfaces_1.AlertLevel.OVERSTOCK,
                value,
            };
        });
    }
    /**
     * المنتجات حسب الفئة
     */
    async getByCategory(categoryId) {
        const products = await this.prisma.product.findMany({
            where: { categoryId, deletedAt: null },
            include: { category: true },
        });
        return products.map(p => {
            const alertLevel = this.calculateAlertLevel(p.currentStock, p.minStock, p.maxStock);
            const value = new library_1.Decimal(p.currentStock).times(p.costPrice);
            return {
                productId: p.id,
                product: {
                    id: p.id,
                    name: p.name,
                    code: p.code || '',
                    costPrice: p.costPrice,
                    sellingPrice: p.sellingPrice,
                    unit: p.unit,
                },
                currentStock: p.currentStock,
                minStock: p.minStock,
                maxStock: p.maxStock,
                alertLevel,
                value,
            };
        });
    }
    /**
     * تحديث رصيد المنتج
     */
    async updateBalance(productId, newQuantity) {
        const product = await this.prisma.product.update({
            where: { id: productId },
            data: { currentStock: newQuantity },
            include: { category: true },
        });
        const value = new library_1.Decimal(product.currentStock).times(product.costPrice);
        const alertLevel = this.calculateAlertLevel(product.currentStock, product.minStock, product.maxStock);
        return {
            productId: product.id,
            product: {
                id: product.id,
                name: product.name,
                code: product.code || '',
                costPrice: product.costPrice,
                sellingPrice: product.sellingPrice,
                unit: product.unit,
            },
            currentStock: product.currentStock,
            minStock: product.minStock,
            maxStock: product.maxStock,
            alertLevel,
            value,
        };
    }
    // ==================== HELPERS ====================
    calculateAlertLevel(current, min, max) {
        if (current <= 0)
            return interfaces_1.AlertLevel.CRITICAL;
        if (current <= min)
            return interfaces_1.AlertLevel.WARNING;
        if (max && current > max)
            return interfaces_1.AlertLevel.OVERSTOCK;
        return interfaces_1.AlertLevel.NORMAL;
    }
    getOrderBy(sortBy, sortOrder) {
        const order = sortOrder === 'asc' ? 'asc' : 'desc';
        switch (sortBy) {
            case 'stock':
                return { currentStock: order };
            case 'value':
                return { costPrice: order }; // Approximate
            case 'alertLevel':
                return { currentStock: order }; // Re-sort by stock
            default:
                return { name: order };
        }
    }
}
exports.StockRepository = StockRepository;
//# sourceMappingURL=StockRepository.js.map