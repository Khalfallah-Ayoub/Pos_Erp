"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrderService = void 0;
const library_1 = require("@prisma/client/runtime/library");
const PurchaseOrderExceptions_1 = require("../exceptions/PurchaseOrderExceptions");
class PurchaseOrderService {
    repository;
    prisma;
    constructor(repository, prisma) {
        this.repository = repository;
        this.prisma = prisma;
    }
    // ============================================================
    // Create Purchase Order
    // ============================================================
    async createPurchaseOrder(data) {
        // Validate supplier exists
        const supplier = await this.prisma.supplier.findUnique({
            where: { id: data.supplierId },
        });
        if (!supplier) {
            throw new PurchaseOrderExceptions_1.SupplierNotFoundError(data.supplierId);
        }
        // Validate createdBy exists
        const user = await this.prisma.user.findUnique({
            where: { id: data.createdById },
        });
        if (!user) {
            throw new PurchaseOrderExceptions_1.UserNotFoundError(data.createdById);
        }
        // Validate order number is unique
        const existing = await this.repository.findByOrderNumber(data.orderNumber);
        if (existing) {
            throw new PurchaseOrderExceptions_1.PurchaseOrderNumberAlreadyExistsError(data.orderNumber);
        }
        // Validate all products exist
        for (const item of data.items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
            });
            if (!product) {
                throw new PurchaseOrderExceptions_1.ProductNotFoundError(item.productId);
            }
            // Validate quantities
            if (item.quantity <= 0) {
                throw new PurchaseOrderExceptions_1.InvalidQuantityError('Quantity must be positive');
            }
            if (item.unitCost <= 0) {
                throw new PurchaseOrderExceptions_1.InvalidQuantityError('Unit cost must be positive');
            }
        }
        return this.repository.create(data);
    }
    // ============================================================
    // Get Purchase Order
    // ============================================================
    async getPurchaseOrder(id) {
        const po = await this.repository.findById(id);
        if (!po) {
            throw new PurchaseOrderExceptions_1.PurchaseOrderNotFoundError(id);
        }
        return po;
    }
    async getPurchaseOrderWithDetails(id) {
        const po = await this.prisma.purchaseOrder.findUnique({
            where: { id },
            include: {
                supplier: true,
                createdBy: true,
                approvedBy: true,
                items: {
                    where: { deletedAt: null },
                    include: { product: true },
                },
                payments: {
                    where: { deletedAt: null },
                    include: { receivedBy: true },
                },
            },
        });
        if (!po) {
            throw new PurchaseOrderExceptions_1.PurchaseOrderNotFoundError(id);
        }
        return po;
    }
    // ============================================================
    // Get All Purchase Orders
    // ============================================================
    async getAllPurchaseOrders(options) {
        return this.repository.findAll(options);
    }
    // ============================================================
    // Update Purchase Order
    // ============================================================
    async updatePurchaseOrder(id, data) {
        const po = await this.getPurchaseOrder(id);
        // Can only update if status is DRAFT
        if (po.status !== 'DRAFT') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderStatusError('Can only update purchase orders in DRAFT status');
        }
        return this.repository.update(id, data);
    }
    // ============================================================
    // Delete Purchase Order
    // ============================================================
    async deletePurchaseOrder(id) {
        const po = await this.getPurchaseOrder(id);
        if (po.status !== 'DRAFT') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderStatusError('Can only delete purchase orders in DRAFT status');
        }
        await this.repository.delete(id);
    }
    // ============================================================
    // Restore Purchase Order
    // ============================================================
    async restorePurchaseOrder(id) {
        return this.repository.restore(id);
    }
    // ============================================================
    // Status Transitions
    // ============================================================
    async orderPurchaseOrder(id, approvedById) {
        const po = await this.getPurchaseOrder(id);
        // Validate transition
        if (po.status !== 'DRAFT') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderTransitionError(po.status, 'ORDERED');
        }
        // Validate PO has items
        const items = await this.repository.getItems(id);
        if (items.length === 0) {
            throw new PurchaseOrderExceptions_1.EmptyPurchaseOrderError();
        }
        if (approvedById) {
            const user = await this.prisma.user.findUnique({
                where: { id: approvedById },
            });
            if (!user) {
                throw new PurchaseOrderExceptions_1.UserNotFoundError(approvedById);
            }
            return this.repository.approve(id, approvedById);
        }
        return this.repository.updateStatus(id, 'ORDERED');
    }
    async receivePurchaseOrder(id) {
        const po = await this.getPurchaseOrder(id);
        // Validate transition
        if (po.status === 'RECEIVED' || po.status === 'CANCELLED') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderTransitionError(po.status, 'RECEIVED');
        }
        const receivedAt = new Date();
        return this.repository.updateStatus(id, 'RECEIVED');
    }
    async cancelPurchaseOrder(id) {
        const po = await this.getPurchaseOrder(id);
        if (po.status === 'RECEIVED' || po.status === 'CANCELLED') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderTransitionError(po.status, 'CANCELLED');
        }
        return this.repository.updateStatus(id, 'CANCELLED');
    }
    async approvePurchaseOrder(id, approvedById) {
        const po = await this.getPurchaseOrder(id);
        // Validate user exists
        const user = await this.prisma.user.findUnique({
            where: { id: approvedById },
        });
        if (!user) {
            throw new PurchaseOrderExceptions_1.UserNotFoundError(approvedById);
        }
        // Can only approve if in DRAFT
        if (po.status !== 'DRAFT') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderStatusError('Can only approve purchase orders in DRAFT status');
        }
        return this.repository.approve(id, approvedById);
    }
    // ============================================================
    // Items Management
    // ============================================================
    async getPurchaseOrderItems(purchaseOrderId) {
        const po = await this.getPurchaseOrder(purchaseOrderId);
        return this.repository.getItems(purchaseOrderId);
    }
    async addPurchaseOrderItem(purchaseOrderId, item) {
        const po = await this.getPurchaseOrder(purchaseOrderId);
        // Can only add items if status is DRAFT
        if (po.status !== 'DRAFT') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderStatusError('Can only add items to purchase orders in DRAFT status');
        }
        // Validate product exists
        const product = await this.prisma.product.findUnique({
            where: { id: item.productId },
        });
        if (!product) {
            throw new PurchaseOrderExceptions_1.ProductNotFoundError(item.productId);
        }
        // Validate quantities
        if (item.quantity <= 0) {
            throw new PurchaseOrderExceptions_1.InvalidQuantityError('Quantity must be positive');
        }
        if (item.unitCost <= 0) {
            throw new PurchaseOrderExceptions_1.InvalidQuantityError('Unit cost must be positive');
        }
        return this.repository.addItem(purchaseOrderId, item);
    }
    async updatePurchaseOrderItem(purchaseOrderId, itemId, data) {
        const po = await this.getPurchaseOrder(purchaseOrderId);
        // Can only update items if status is DRAFT
        if (po.status !== 'DRAFT') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderStatusError('Can only update items in purchase orders with DRAFT status');
        }
        // Validate item exists and belongs to this PO
        const item = await this.repository.getItemById(itemId);
        if (!item || item.purchaseOrderId !== purchaseOrderId) {
            throw new PurchaseOrderExceptions_1.PurchaseOrderItemNotFoundError(itemId);
        }
        // Validate quantities if provided
        if (data.quantity !== undefined && data.quantity <= 0) {
            throw new PurchaseOrderExceptions_1.InvalidQuantityError('Quantity must be positive');
        }
        if (data.unitCost !== undefined && data.unitCost <= 0) {
            throw new PurchaseOrderExceptions_1.InvalidQuantityError('Unit cost must be positive');
        }
        return this.repository.updateItem(itemId, data);
    }
    async removePurchaseOrderItem(purchaseOrderId, itemId) {
        const po = await this.getPurchaseOrder(purchaseOrderId);
        // Can only remove items if status is DRAFT
        if (po.status !== 'DRAFT') {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderStatusError('Can only remove items from purchase orders in DRAFT status');
        }
        // Validate item exists and belongs to this PO
        const item = await this.repository.getItemById(itemId);
        if (!item || item.purchaseOrderId !== purchaseOrderId) {
            throw new PurchaseOrderExceptions_1.PurchaseOrderItemNotFoundError(itemId);
        }
        await this.repository.removeItem(itemId);
    }
    async receiveItemQuantity(itemId, receivedQuantity) {
        // Validate item exists
        const item = await this.repository.getItemById(itemId);
        if (!item) {
            throw new PurchaseOrderExceptions_1.PurchaseOrderItemNotFoundError(itemId);
        }
        // Validate received quantity
        if (receivedQuantity < 0 || receivedQuantity > item.quantity) {
            throw new PurchaseOrderExceptions_1.InvalidQuantityError(`Received quantity must be between 0 and ${item.quantity}`);
        }
        return this.repository.receiveItems(itemId, receivedQuantity);
    }
    // ============================================================
    // Payments Management
    // ============================================================
    async getPurchaseOrderPayments(purchaseOrderId) {
        const po = await this.getPurchaseOrder(purchaseOrderId);
        return this.repository.getPayments(purchaseOrderId);
    }
    async recordPayment(purchaseOrderId, data) {
        const po = await this.getPurchaseOrder(purchaseOrderId);
        // Validate payment amount
        if (data.amount <= 0) {
            throw new PurchaseOrderExceptions_1.InvalidQuantityError('Payment amount must be positive');
        }
        if (data.amount > Number(po.remainingAmount)) {
            throw new PurchaseOrderExceptions_1.PaymentAmountExceedsError(`Payment amount cannot exceed remaining amount of ${po.remainingAmount}`);
        }
        // Validate user if provided
        if (data.receivedById) {
            const user = await this.prisma.user.findUnique({
                where: { id: data.receivedById },
            });
            if (!user) {
                throw new PurchaseOrderExceptions_1.UserNotFoundError(data.receivedById);
            }
        }
        const payment = await this.repository.addPayment(purchaseOrderId, data);
        // Update PO payment status
        const newPaidAmount = Number(po.paidAmount) + data.amount;
        const newRemainingAmount = Number(po.total) - newPaidAmount;
        const newPaymentStatus = newRemainingAmount === 0
            ? 'PAID'
            : newPaidAmount > 0
                ? 'PARTIALLY_PAID'
                : 'UNPAID';
        await this.prisma.purchaseOrder.update({
            where: { id: purchaseOrderId },
            data: {
                paidAmount: new library_1.Decimal(newPaidAmount),
                remainingAmount: new library_1.Decimal(newRemainingAmount),
                paymentStatus: newPaymentStatus,
            },
        });
        // Update supplier balance
        await this.prisma.supplier.update({
            where: { id: po.supplierId },
            data: {
                balance: {
                    increment: new library_1.Decimal(data.amount),
                },
            },
        });
        return payment;
    }
    // ============================================================
    // Filters
    // ============================================================
    async getPurchaseOrdersBySupplier(supplierId, options) {
        // Validate supplier exists
        const supplier = await this.prisma.supplier.findUnique({
            where: { id: supplierId },
        });
        if (!supplier) {
            throw new PurchaseOrderExceptions_1.SupplierNotFoundError(supplierId);
        }
        return this.repository.findBySupplierId(supplierId, options);
    }
    async getPurchaseOrdersByStatus(status, options) {
        const validStatuses = ['DRAFT', 'ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'];
        if (!validStatuses.includes(status)) {
            throw new PurchaseOrderExceptions_1.InvalidPurchaseOrderStatusError(`Invalid status: ${status}`);
        }
        return this.repository.findByStatus(status, options);
    }
    async searchPurchaseOrders(query, options) {
        if (query.trim().length === 0) {
            throw new Error('Search query cannot be empty');
        }
        return this.repository.search(query, options);
    }
    // ============================================================
    // Analytics
    // ============================================================
    async getAnalytics(startDate, endDate) {
        const query = {
            deletedAt: null,
        };
        if (startDate) {
            query.orderedAt = { gte: startDate };
        }
        if (endDate) {
            if (!query.orderedAt) {
                query.orderedAt = {};
            }
            query.orderedAt.lte = endDate;
        }
        const [totalPOs, draftCount, orderedCount, receivedCount, cancelledCount, totalSpent] = await Promise.all([
            this.prisma.purchaseOrder.count({ where: query }),
            this.prisma.purchaseOrder.count({ where: { ...query, status: 'DRAFT' } }),
            this.prisma.purchaseOrder.count({ where: { ...query, status: 'ORDERED' } }),
            this.prisma.purchaseOrder.count({ where: { ...query, status: 'RECEIVED' } }),
            this.prisma.purchaseOrder.count({ where: { ...query, status: 'CANCELLED' } }),
            this.prisma.purchaseOrder.aggregate({
                where: query,
                _sum: { total: true },
            }),
        ]);
        return {
            totalPurchaseOrders: totalPOs,
            byStatus: {
                draft: draftCount,
                ordered: orderedCount,
                received: receivedCount,
                cancelled: cancelledCount,
            },
            totalSpent: Number(totalSpent._sum.total || 0),
            averagePerOrder: totalPOs > 0 ? Number(totalSpent._sum.total || 0) / totalPOs : 0,
        };
    }
}
exports.PurchaseOrderService = PurchaseOrderService;
//# sourceMappingURL=PurchaseOrderService.js.map