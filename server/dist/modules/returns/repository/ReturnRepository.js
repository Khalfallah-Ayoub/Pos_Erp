"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReturnRepository = void 0;
class ReturnRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const { items, ...returnData } = data;
        // Create return first without items
        const saleReturn = await this.prisma.saleReturn.create({
            data: {
                returnNumber: returnData.returnNumber,
                saleId: returnData.saleId,
                customerId: returnData.customerId || null,
                processedById: returnData.processedById || null,
                reason: returnData.reason || null,
                status: returnData.status || 'PENDING',
                subtotal: returnData.subtotal || 0,
                discountAmount: returnData.discountAmount || 0,
                totalRefund: returnData.totalRefund || 0,
                refundMethod: returnData.refundMethod || null,
                restockToInventory: returnData.restockToInventory !== false,
                notes: returnData.notes || null,
                localId: returnData.localId || null,
                isSynced: returnData.isSynced !== false,
                syncedAt: returnData.syncedAt || null,
            },
            include: {
                items: true,
                sale: true,
                customer: true,
                processedBy: true,
            },
        });
        // Then create items if provided
        if (items && items.create && items.create.length > 0) {
            for (const item of items.create) {
                await this.prisma.saleReturnItem.create({
                    data: {
                        ...item,
                        saleReturnId: saleReturn.id,
                    },
                });
            }
            // Fetch the return again with items
            return this.prisma.saleReturn.findUnique({
                where: { id: saleReturn.id },
                include: {
                    items: true,
                    sale: true,
                    customer: true,
                    processedBy: true,
                },
            });
        }
        return saleReturn;
    }
    async findById(id) {
        return this.prisma.saleReturn.findUnique({
            where: { id },
            include: {
                items: true,
                sale: true,
                customer: true,
                processedBy: true,
            },
        });
    }
    async findByReturnNumber(returnNumber) {
        return this.prisma.saleReturn.findUnique({
            where: { returnNumber },
            include: {
                items: true,
                sale: true,
                customer: true,
                processedBy: true,
            },
        });
    }
    async findAll(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            ...(options?.status && { status: options.status }),
            ...(options?.customerId && { customerId: options.customerId }),
            ...(options?.saleId && { saleId: options.saleId }),
            ...(options?.startDate || options?.endDate) && {
                createdAt: {
                    ...(options?.startDate && { gte: options.startDate }),
                    ...(options?.endDate && { lte: options.endDate }),
                },
            },
        };
        const [returns, total] = await Promise.all([
            this.prisma.saleReturn.findMany({
                where,
                include: {
                    items: true,
                    sale: true,
                    customer: true,
                    processedBy: true,
                },
                orderBy: {
                    [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
                },
                skip,
                take: limit,
            }),
            this.prisma.saleReturn.count({ where }),
        ]);
        return {
            returns: returns,
            total,
        };
    }
    async findByCustomerId(customerId, options) {
        return this.findAll({
            ...options,
            customerId,
        });
    }
    async findByStatus(status, options) {
        return this.findAll({
            ...options,
            status,
        });
    }
    async findBySaleId(saleId) {
        return this.prisma.saleReturn.findMany({
            where: {
                saleId,
                status: { not: 'REJECTED' },
            },
            include: {
                items: true,
                sale: true,
                customer: true,
                processedBy: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findByDateRange(startDate, endDate) {
        return this.prisma.saleReturn.findMany({
            where: {
                createdAt: {
                    gte: startDate,
                    lte: endDate,
                },
                status: { not: 'REJECTED' },
            },
            include: {
                items: true,
                sale: true,
                customer: true,
                processedBy: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async update(id, data) {
        return this.prisma.saleReturn.update({
            where: { id },
            data,
            include: {
                items: true,
                sale: true,
                customer: true,
                processedBy: true,
            },
        });
    }
    async updateStatus(id, status) {
        return this.update(id, { status });
    }
    async softDelete(id) {
        await this.prisma.saleReturn.update({
            where: { id },
            data: { status: 'REJECTED' },
        });
    }
    async countByStatus() {
        const results = await this.prisma.saleReturn.groupBy({
            by: ['status'],
            where: { status: { not: 'REJECTED' } },
            _count: true,
        });
        return results.reduce((acc, item) => {
            acc[item.status] = item._count;
            return acc;
        }, {});
    }
    async count() {
        return this.prisma.saleReturn.count({
            where: { status: { not: 'REJECTED' } },
        });
    }
}
exports.ReturnRepository = ReturnRepository;
//# sourceMappingURL=ReturnRepository.js.map