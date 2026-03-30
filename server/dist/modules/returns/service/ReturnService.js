"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReturnService = exports.InvalidRefundMethodError = exports.ReturnAlreadyProcessedError = exports.InvalidReturnQuantityError = exports.SaleNotFoundError = exports.InvalidReturnStatusError = exports.ReturnNotFoundError = void 0;
// Custom Errors
class ReturnNotFoundError extends Error {
    constructor(id) {
        super(`Return with ID ${id} not found`);
        this.name = 'ReturnNotFoundError';
    }
}
exports.ReturnNotFoundError = ReturnNotFoundError;
class InvalidReturnStatusError extends Error {
    constructor(status) {
        super(`Invalid return status: ${status}`);
        this.name = 'InvalidReturnStatusError';
    }
}
exports.InvalidReturnStatusError = InvalidReturnStatusError;
class SaleNotFoundError extends Error {
    constructor(id) {
        super(`Sale with ID ${id} not found`);
        this.name = 'SaleNotFoundError';
    }
}
exports.SaleNotFoundError = SaleNotFoundError;
class InvalidReturnQuantityError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidReturnQuantityError';
    }
}
exports.InvalidReturnQuantityError = InvalidReturnQuantityError;
class ReturnAlreadyProcessedError extends Error {
    constructor(id) {
        super(`Return ${id} has already been processed`);
        this.name = 'ReturnAlreadyProcessedError';
    }
}
exports.ReturnAlreadyProcessedError = ReturnAlreadyProcessedError;
class InvalidRefundMethodError extends Error {
    constructor(method) {
        super(`Invalid refund method: ${method}`);
        this.name = 'InvalidRefundMethodError';
    }
}
exports.InvalidRefundMethodError = InvalidRefundMethodError;
class ReturnService {
    repository;
    prisma;
    notificationService;
    userRepository;
    constructor(repository, prisma, notificationService, userRepository) {
        this.repository = repository;
        this.prisma = prisma;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }
    // Generate unique return number
    async generateReturnNumber() {
        const now = new Date();
        const date = now.toISOString().split('T')[0].replace(/-/g, '');
        const time = now.toTimeString().slice(0, 6).replace(/:/g, '');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `RET-${date}-${time}-${random}`;
    }
    async createReturn(data) {
        // Validate sale exists
        const sale = await this.prisma.sale.findUnique({
            where: { id: data.saleId },
            include: { items: true, customer: true },
        });
        if (!sale) {
            throw new SaleNotFoundError(data.saleId);
        }
        // Validate items
        if (!data.items || data.items.length === 0) {
            throw new InvalidReturnQuantityError('At least one item is required');
        }
        // Validate each item exists in the sale and has proper quantity
        for (const item of data.items) {
            const saleItem = sale.items.find(si => si.id === item.saleItemId || si.productId === item.productId);
            if (!saleItem) {
                throw new InvalidReturnQuantityError(`Item not found in original sale`);
            }
            if (item.quantity > saleItem.quantity) {
                throw new InvalidReturnQuantityError(`Cannot return ${item.quantity} units. Only ${saleItem.quantity} were sold`);
            }
            if (item.quantity <= 0) {
                throw new InvalidReturnQuantityError('Return quantity must be positive');
            }
        }
        // Generate return number
        const returnNumber = await this.generateReturnNumber();
        // Create return
        const returnData = {
            returnNumber,
            saleId: data.saleId,
            customerId: sale.customerId,
            reason: data.reason,
            status: 'PENDING',
            restockToInventory: data.restockToInventory ?? true,
            notes: data.notes,
            items: {
                create: data.items.map(item => ({
                    productId: item.productId,
                    saleItemId: item.saleItemId,
                    quantity: item.quantity,
                    restockedQuantity: 0,
                    unitRefund: item.unitRefund,
                    unitCostAtReturn: item.unitCostAtReturn,
                    totalRefund: item.quantity * item.unitRefund,
                })),
            },
        };
        const returnRecord = await this.repository.create(returnData);
        // Send notification to admins (fire-and-forget)
        if (this.notificationService && this.userRepository) {
            setImmediate(async () => {
                try {
                    const admins = await this.userRepository.findByRole('ADMIN');
                    for (const admin of admins) {
                        await this.notificationService.createAndSend({
                            userId: admin.id,
                            type: 'PRODUCT_RETURNED',
                            title: '📦 منتج تم إرجاعه',
                            body: `تم استلام إرجاع من العميل - ${sale.customer?.name || 'عميل'} برقم ${returnNumber}`,
                            data: {
                                returnId: returnRecord.id,
                                saleId: data.saleId,
                                customerId: sale.customerId,
                                quantity: data.items.reduce((sum, item) => sum + item.quantity, 0),
                                totalRefund: data.items.reduce((sum, item) => sum + (item.quantity * item.unitRefund), 0),
                                reason: data.reason,
                            },
                        });
                    }
                }
                catch (error) {
                    console.error('Failed to send return notification:', error);
                }
            });
        }
        return returnRecord;
    }
    async getReturnById(id) {
        return this.repository.findById(id);
    }
    async getAllReturns(options) {
        return this.repository.findAll(options);
    }
    async updateReturn(id, data) {
        const returnRecord = await this.repository.findById(id);
        if (!returnRecord) {
            throw new ReturnNotFoundError(id);
        }
        if (returnRecord.status !== 'PENDING') {
            throw new ReturnAlreadyProcessedError(id);
        }
        return this.repository.update(id, data);
    }
    async deleteReturn(id) {
        const returnRecord = await this.repository.findById(id);
        if (!returnRecord) {
            throw new ReturnNotFoundError(id);
        }
        if (returnRecord.status === 'COMPLETED') {
            throw new ReturnAlreadyProcessedError(id);
        }
        await this.repository.softDelete(id);
    }
    async getReturnsByCustomer(customerId, options) {
        return this.repository.findByCustomerId(customerId, options);
    }
    async getReturnsByStatus(status, options) {
        const validStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'];
        if (!validStatuses.includes(status)) {
            throw new InvalidReturnStatusError(status);
        }
        return this.repository.findByStatus(status, options);
    }
    async getReturnsBySale(saleId) {
        return this.repository.findBySaleId(saleId);
    }
    async approveReturn(id, data) {
        const returnRecord = await this.repository.findById(id);
        if (!returnRecord) {
            throw new ReturnNotFoundError(id);
        }
        if (returnRecord.status !== 'PENDING') {
            throw new ReturnAlreadyProcessedError(id);
        }
        const validMethods = ['CASH', 'STORE_CREDIT', 'EXCHANGE', 'TRANSFER'];
        if (!validMethods.includes(data.refundMethod)) {
            throw new InvalidRefundMethodError(data.refundMethod);
        }
        // Update return status to APPROVED
        return this.repository.update(id, {
            status: 'APPROVED',
            refundMethod: data.refundMethod,
            processedById: data.processedById,
            notes: data.notes || returnRecord.notes,
        });
    }
    async rejectReturn(id, reason) {
        const returnRecord = await this.repository.findById(id);
        if (!returnRecord) {
            throw new ReturnNotFoundError(id);
        }
        if (returnRecord.status !== 'PENDING') {
            throw new ReturnAlreadyProcessedError(id);
        }
        return this.repository.update(id, {
            status: 'REJECTED',
            notes: reason,
        });
    }
    async processRefund(id, refundMethod) {
        const returnRecord = await this.repository.findById(id);
        if (!returnRecord) {
            throw new ReturnNotFoundError(id);
        }
        if (returnRecord.status !== 'APPROVED') {
            throw new InvalidReturnStatusError(`Return must be APPROVED before processing refund. Current status: ${returnRecord.status}`);
        }
        // Get return items
        const items = await this.prisma.saleReturnItem.findMany({
            where: { saleReturnId: id },
            include: { product: true },
        });
        // Restock inventory if configured
        if (returnRecord.restockToInventory) {
            for (const item of items) {
                await this.prisma.product.update({
                    where: { id: item.productId },
                    data: { currentStock: { increment: item.quantity } },
                });
                // Create stock movement
                const product = await this.prisma.product.findUnique({
                    where: { id: item.productId },
                    select: { currentStock: true },
                });
                await this.prisma.stockMovement.create({
                    data: {
                        productId: item.productId,
                        type: 'RETURN',
                        quantity: item.quantity,
                        previousStock: (product?.currentStock || 0) - item.quantity,
                        newStock: product?.currentStock || 0,
                        reason: `Return from sale ${returnRecord.saleId}`,
                        reference: returnRecord.returnNumber,
                        notes: `Restock from return - ${returnRecord.reason}`,
                    },
                });
                // Update restocked quantity
                await this.prisma.saleReturnItem.update({
                    where: { id: item.id },
                    data: { restockedQuantity: item.quantity },
                });
            }
        }
        // Mark return as COMPLETED
        return this.repository.update(id, {
            status: 'COMPLETED',
            refundMethod: refundMethod,
        });
    }
    async getReturnStatistics() {
        const countByStatus = await this.repository.countByStatus();
        const allReturns = await this.repository.findAll({ limit: 10000 });
        const totalRefunded = allReturns.returns.reduce((sum, ret) => {
            const refund = typeof ret.totalRefund === 'string'
                ? parseFloat(ret.totalRefund)
                : Number(ret.totalRefund);
            return sum + refund;
        }, 0);
        const totalReturns = await this.repository.count();
        const completedCount = countByStatus['COMPLETED'] || 0;
        const averageRefund = completedCount > 0 ? totalRefunded / completedCount : 0;
        // Calculate return rate (returned items / total sold items)
        const totalSalesCount = await this.prisma.sale.count({ where: { status: { not: 'CANCELLED' } } });
        const returnRate = totalSalesCount > 0 ? (totalReturns / totalSalesCount) * 100 : 0;
        return {
            totalReturns,
            pendingReturns: countByStatus['PENDING'] || 0,
            approvedReturns: countByStatus['APPROVED'] || 0,
            rejectedReturns: countByStatus['REJECTED'] || 0,
            completedReturns: countByStatus['COMPLETED'] || 0,
            totalRefunded,
            averageRefundValue: averageRefund,
            returnRate: parseFloat(returnRate.toFixed(2)),
        };
    }
    async getReturnsByDateRange(startDate, endDate) {
        return this.repository.findByDateRange(startDate, endDate);
    }
}
exports.ReturnService = ReturnService;
//# sourceMappingURL=ReturnService.js.map