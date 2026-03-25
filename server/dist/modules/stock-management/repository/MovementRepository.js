"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MovementRepository = void 0;
/**
 * Movement Repository - حركات المخزون
 * معالجة تسجيل وتتبع حركات المخزون
 */
class MovementRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * تسجيل حركة مخزون جديدة
     */
    async recordMovement(data) {
        // احصل على الرصيد الحالي للمنتج
        const product = await this.prisma.product.findUniqueOrThrow({
            where: { id: data.productId },
        });
        const newStock = product.currentStock + data.quantity;
        // سجل الحركة
        const movement = await this.prisma.stockMovement.create({
            data: {
                productId: data.productId,
                type: data.type,
                quantity: data.quantity,
                previousStock: product.currentStock,
                newStock,
                reason: data.reason,
                reference: data.reference,
                notes: data.notes,
                createdById: data.createdById,
            },
        });
        // حدّث رصيد المنتج
        await this.prisma.product.update({
            where: { id: data.productId },
            data: { currentStock: newStock },
        });
        return movement;
    }
    /**
     * احصل على حركات المخزون مع الترقيم والتصفية
     */
    async getMovements(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            ...(options?.productId && { productId: options.productId }),
            ...(options?.type && { type: options.type }),
            ...(options?.startDate && { createdAt: { gte: new Date(options.startDate) } }),
            ...(options?.endDate && { createdAt: { lte: new Date(options.endDate) } }),
        };
        const [movements, total] = await Promise.all([
            this.prisma.stockMovement.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
                },
            }),
            this.prisma.stockMovement.count({ where }),
        ]);
        return {
            movements: movements,
            total,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    /**
     * احصل على حركات منتج واحد
     */
    async getMovementsByProduct(productId, limit = 50) {
        const movements = await this.prisma.stockMovement.findMany({
            where: { productId },
            take: limit,
            orderBy: { createdAt: 'desc' },
        });
        return movements;
    }
    /**
     * احصل على حركات حسب النوع
     */
    async getMovementsByType(type, limit = 50) {
        const movements = await this.prisma.stockMovement.findMany({
            where: { type },
            take: limit,
            orderBy: { createdAt: 'desc' },
        });
        return movements;
    }
    /**
     * الحصول على سجل رصيد المنتج عبر الزمن
     */
    async getBalanceHistory(productId) {
        const movements = await this.prisma.stockMovement.findMany({
            where: { productId },
            orderBy: { createdAt: 'asc' },
        });
        return movements.map(m => ({
            date: m.createdAt,
            quantity: m.newStock,
            movement: m.type,
        }));
    }
    /**
     * الحصول على سجل تدقيق كامل (جميع الحركات)
     */
    async getAuditTrail(startDate, endDate) {
        const movements = await this.prisma.stockMovement.findMany({
            where: {
                createdAt: {
                    ...(startDate && { gte: startDate }),
                    ...(endDate && { lte: endDate }),
                },
            },
            orderBy: { createdAt: 'desc' },
            include: { createdBy: true, product: true },
        });
        return movements;
    }
}
exports.MovementRepository = MovementRepository;
//# sourceMappingURL=MovementRepository.js.map