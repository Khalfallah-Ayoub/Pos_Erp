"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockMovementRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
/**
 * Inventory/Stock Movement Repository
 * Repository Pattern: Handles all database operations for Stock Movement entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements IInventoryRepository interface
 */
class StockMovementRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async recordMovement(data) {
        /**
         * Atomic transaction to ensure consistency:
         * 1. Get current stock from product
         * 2. Calculate new stock
         * 3. Create stock movement record
         * 4. Update product stock
         */
        const movement = await this.prisma.$transaction(async (tx) => {
            // Get current product stock
            const product = await tx.product.findUnique({
                where: { id: data.productId },
                select: { currentStock: true },
            });
            if (!product) {
                throw new Error(`Product with ID ${data.productId} not found`);
            }
            const previousStock = product.currentStock;
            const newStock = previousStock + data.quantity;
            // Validate new stock is not negative
            if (newStock < 0) {
                throw new Error(`Cannot reduce stock below 0. Current: ${previousStock}, Change: ${data.quantity}`);
            }
            // Create stock movement record
            const stockMovement = await tx.stockMovement.create({
                data: {
                    productId: data.productId,
                    type: data.type,
                    quantity: data.quantity,
                    previousStock,
                    newStock,
                    reason: data.reason,
                    reference: data.reference || null,
                    createdById: data.createdById || null,
                },
            });
            // Update product current stock
            await tx.product.update({
                where: { id: data.productId },
                data: {
                    currentStock: newStock,
                },
            });
            return stockMovement;
        });
        return movement;
    }
    async getMovements(productId, options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            productId,
            ...(options?.type && { type: options.type }),
        };
        const orderBy = {
            [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        };
        const [movements, total] = await Promise.all([
            this.prisma.stockMovement.findMany({
                where,
                skip,
                take: limit,
                orderBy,
                include: {
                    product: true,
                    createdBy: true,
                },
            }),
            this.prisma.stockMovement.count({ where }),
        ]);
        return { movements: movements, total };
    }
    async getMovementsByType(productId, type) {
        const movements = await this.prisma.stockMovement.findMany({
            where: {
                productId,
                type: type,
            },
            orderBy: { createdAt: 'desc' },
            include: {
                product: true,
                createdBy: true,
            },
        });
        return movements;
    }
    async getMovementHistory(productId, limit = 20) {
        const movements = await this.prisma.stockMovement.findMany({
            where: { productId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            include: {
                product: true,
                createdBy: true,
            },
        });
        return movements;
    }
    async getCurrentBalance(productId) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            select: { currentStock: true },
        });
        return product?.currentStock || 0;
    }
    async getInventorySummary() {
        // Get all active products with their stock info
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                isActive: true,
            },
            select: {
                currentStock: true,
                minStock: true,
                maxStock: true,
                costPrice: true,
            },
        });
        let totalItems = 0;
        let totalValue = new library_1.Decimal(0);
        let lowStockCount = 0;
        let overStockCount = 0;
        for (const product of products) {
            totalItems += product.currentStock;
            // Calculate total value
            totalValue = totalValue.plus(new library_1.Decimal(product.costPrice).times(product.currentStock));
            // Check stock levels
            if (product.currentStock <= product.minStock) {
                lowStockCount++;
            }
            if (product.maxStock && product.currentStock > product.maxStock) {
                overStockCount++;
            }
        }
        const averageStockLevel = products.length > 0 ? totalItems / products.length : 0;
        return {
            totalItems,
            totalValue: parseFloat(totalValue.toString()),
            lowStockProducts: lowStockCount,
            overStockProducts: overStockCount,
            averageStockLevel: Math.round(averageStockLevel),
        };
    }
    async getInventoryValue() {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
                isActive: true,
            },
            select: {
                currentStock: true,
                costPrice: true,
            },
        });
        let totalValue = new library_1.Decimal(0);
        for (const product of products) {
            totalValue = totalValue.plus(new library_1.Decimal(product.costPrice).times(product.currentStock));
        }
        const averageValue = products.length > 0
            ? parseFloat(totalValue.toString()) / products.length
            : 0;
        return {
            totalValue: parseFloat(totalValue.toString()),
            averageValue: Math.round(averageValue * 100) / 100,
        };
    }
    async getMovementsByDateRange(productId, startDate, endDate) {
        const movements = await this.prisma.stockMovement.findMany({
            where: {
                productId,
                createdAt: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            orderBy: { createdAt: 'desc' },
            include: {
                product: true,
                createdBy: true,
            },
        });
        return movements;
    }
}
exports.StockMovementRepository = StockMovementRepository;
//# sourceMappingURL=StockMovementRepository.js.map