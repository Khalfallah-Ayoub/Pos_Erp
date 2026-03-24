"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
/**
 * Product Repository
 * Repository Pattern: Handles all database operations for Product entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements IProductRepository interface
 */
class ProductRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findById(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
        });
        return product;
    }
    async findWithDetails(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: {
                category: true,
                preferredSupplier: true,
                _count: {
                    select: {
                        stockMovements: true,
                        saleItems: true,
                        purchaseOrderItems: true,
                    },
                },
            },
        });
        return product;
    }
    async findByCode(code) {
        const product = await this.prisma.product.findFirst({
            where: {
                code: {
                    equals: code,
                    mode: 'insensitive',
                },
                deletedAt: null,
            },
        });
        return product;
    }
    async findByBarcode(barcode) {
        const product = await this.prisma.product.findFirst({
            where: {
                barcode: {
                    equals: barcode,
                    mode: 'insensitive',
                },
                deletedAt: null,
            },
        });
        return product;
    }
    async create(data) {
        const product = await this.prisma.product.create({
            data: {
                code: data.code,
                name: data.name,
                description: data.description || null,
                barcode: data.barcode || null,
                sku: data.sku || null,
                costPrice: new library_1.Decimal(data.costPrice),
                sellingPrice: new library_1.Decimal(data.sellingPrice),
                wholesalePrice: data.wholesalePrice ? new library_1.Decimal(data.wholesalePrice) : null,
                currentStock: data.currentStock || 0,
                minStock: data.minStock || 0,
                maxStock: data.maxStock || null,
                unit: data.unit || 'قطعة',
                categoryId: data.categoryId,
                preferredSupplierId: data.preferredSupplierId || null,
                isActive: true,
            },
        });
        return product;
    }
    async update(id, data) {
        const product = await this.prisma.product.update({
            where: { id },
            data: {
                ...(data.code !== undefined && { code: data.code }),
                ...(data.name !== undefined && { name: data.name }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.barcode !== undefined && { barcode: data.barcode }),
                ...(data.sku !== undefined && { sku: data.sku }),
                ...(data.costPrice !== undefined && { costPrice: new library_1.Decimal(data.costPrice) }),
                ...(data.sellingPrice !== undefined && { sellingPrice: new library_1.Decimal(data.sellingPrice) }),
                ...(data.wholesalePrice !== undefined && {
                    wholesalePrice: data.wholesalePrice ? new library_1.Decimal(data.wholesalePrice) : null,
                }),
                ...(data.minStock !== undefined && { minStock: data.minStock }),
                ...(data.maxStock !== undefined && { maxStock: data.maxStock }),
                ...(data.unit !== undefined && { unit: data.unit }),
                ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
                ...(data.preferredSupplierId !== undefined && { preferredSupplierId: data.preferredSupplierId }),
                ...(data.isActive !== undefined && { isActive: data.isActive }),
            },
        });
        return product;
    }
    async softDelete(id) {
        await this.prisma.product.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                isActive: false,
            },
        });
    }
    async restore(id) {
        await this.prisma.product.update({
            where: { id },
            data: {
                deletedAt: null,
                isActive: true,
            },
        });
    }
    async findAll(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            deletedAt: null,
            ...(options?.isActive !== undefined && { isActive: options.isActive }),
            ...(options?.categoryId !== undefined && { categoryId: options.categoryId }),
            ...(options?.inStock !== undefined &&
                options.inStock && { currentStock: { gt: 0 } }),
            ...(options?.search && {
                OR: [
                    { name: { contains: options.search, mode: 'insensitive' } },
                    { code: { contains: options.search, mode: 'insensitive' } },
                    { barcode: { contains: options.search, mode: 'insensitive' } },
                    { sku: { contains: options.search, mode: 'insensitive' } },
                ],
            }),
        };
        const orderBy = {
            [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        };
        const [products, total] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: limit,
                orderBy,
                include: {
                    category: true,
                },
            }),
            this.prisma.product.count({ where }),
        ]);
        return { products: products, total };
    }
    async findByCategory(categoryId) {
        const products = await this.prisma.product.findMany({
            where: {
                categoryId,
                deletedAt: null,
                isActive: true,
            },
            orderBy: { name: 'asc' },
            include: {
                category: true,
            },
        });
        return products;
    }
    async findLowStock(limit = 10) {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                isActive: true,
            },
            orderBy: { currentStock: 'asc' },
        });
        // Filter products where currentStock <= minStock
        const lowStockProducts = products.filter((p) => p.currentStock <= p.minStock).slice(0, limit);
        return lowStockProducts;
    }
    async search(query, limit = 20) {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                isActive: true,
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { code: { contains: query, mode: 'insensitive' } },
                    { barcode: { contains: query, mode: 'insensitive' } },
                    { sku: { contains: query, mode: 'insensitive' } },
                ],
            },
            orderBy: { name: 'asc' },
            take: limit,
            include: {
                category: true,
            },
        });
        return products;
    }
    async getBalance(productId) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            select: { currentStock: true },
        });
        return product?.currentStock || 0;
    }
    async updateStock(productId, newQuantity, reason) {
        const product = await this.prisma.product.update({
            where: { id: productId },
            data: {
                currentStock: newQuantity,
            },
        });
        return product;
    }
    async getStatistics() {
        const [total, active, productsForStats, totalValueData, avgCostData, avgSellingData] = await Promise.all([
            this.prisma.product.count({ where: { deletedAt: null } }),
            this.prisma.product.count({ where: { isActive: true, deletedAt: null } }),
            this.prisma.product.findMany({
                where: { deletedAt: null, isActive: true },
                select: { costPrice: true, currentStock: true, minStock: true },
            }),
            this.prisma.product.aggregate({
                where: { deletedAt: null, isActive: true },
                _sum: {
                    currentStock: true,
                },
            }),
            this.prisma.product.aggregate({
                where: { deletedAt: null },
                _avg: { costPrice: true },
            }),
            this.prisma.product.aggregate({
                where: { deletedAt: null },
                _avg: { sellingPrice: true },
            }),
        ]);
        // Count products where currentStock <= minStock
        const lowStockCount = productsForStats.filter((p) => p.currentStock <= p.minStock).length;
        // Calculate total value (sum of costPrice * currentStock)
        const productsForValue = await this.prisma.product.findMany({
            where: { deletedAt: null, isActive: true },
            select: { costPrice: true, currentStock: true },
        });
        let totalValue = new library_1.Decimal(0);
        for (const product of productsForValue) {
            totalValue = totalValue.plus(new library_1.Decimal(product.costPrice).times(product.currentStock));
        }
        return {
            totalProducts: total,
            activeProducts: active,
            totalValue,
            lowStockCount,
            averageCostPrice: avgCostData._avg.costPrice || new library_1.Decimal(0),
            averageSellingPrice: avgSellingData._avg.sellingPrice || new library_1.Decimal(0),
        };
    }
    /**
     * Get price history for a product
     */
    async getPriceHistory(productId) {
        return this.prisma.productPriceHistory.findMany({
            where: { productId },
            orderBy: { createdAt: 'desc' },
        });
    }
}
exports.ProductRepository = ProductRepository;
//# sourceMappingURL=ProductRepository.js.map