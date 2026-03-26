"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrderRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
class PurchaseOrderRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    // ============================================================
    // Purchase Orders - Basic Operations
    // ============================================================
    async findById(id) {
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
        return po ? this.mapToIPurchaseOrder(po) : null;
    }
    async findByOrderNumber(orderNumber) {
        const po = await this.prisma.purchaseOrder.findUnique({
            where: { orderNumber },
            include: {
                supplier: true,
                createdBy: true,
                approvedBy: true,
                items: {
                    where: { deletedAt: null },
                },
            },
        });
        return po ? this.mapToIPurchaseOrder(po) : null;
    }
    async findBySupplierId(supplierId, options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const [orders, total] = await Promise.all([
            this.prisma.purchaseOrder.findMany({
                where: {
                    supplierId,
                    deletedAt: null,
                },
                include: {
                    supplier: true,
                    createdBy: true,
                    items: { where: { deletedAt: null } },
                },
                skip,
                take: limit,
                orderBy: { orderedAt: 'desc' },
            }),
            this.prisma.purchaseOrder.count({
                where: {
                    supplierId,
                    deletedAt: null,
                },
            }),
        ]);
        return {
            orders: orders.map((po) => this.mapToIPurchaseOrder(po)),
            total,
        };
    }
    async findByStatus(status, options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const [orders, total] = await Promise.all([
            this.prisma.purchaseOrder.findMany({
                where: {
                    status: status,
                    deletedAt: null,
                },
                include: {
                    supplier: true,
                    createdBy: true,
                    items: { where: { deletedAt: null } },
                },
                skip,
                take: limit,
                orderBy: { orderedAt: 'desc' },
            }),
            this.prisma.purchaseOrder.count({
                where: {
                    status: status,
                    deletedAt: null,
                },
            }),
        ]);
        return {
            orders: orders.map((po) => this.mapToIPurchaseOrder(po)),
            total,
        };
    }
    async findAll(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const [orders, total] = await Promise.all([
            this.prisma.purchaseOrder.findMany({
                where: { deletedAt: null },
                include: {
                    supplier: true,
                    createdBy: true,
                    approvedBy: true,
                    items: { where: { deletedAt: null } },
                    payments: { where: { deletedAt: null } },
                },
                skip,
                take: limit,
                orderBy: { orderedAt: 'desc' },
            }),
            this.prisma.purchaseOrder.count({ where: { deletedAt: null } }),
        ]);
        return {
            orders: orders.map((po) => this.mapToIPurchaseOrder(po)),
            total,
        };
    }
    async create(data) {
        const { items: itemsData, ...poData } = data;
        // Calculate totals
        let subtotal = new library_1.Decimal(0);
        for (const item of itemsData) {
            const itemTotal = new library_1.Decimal(item.quantity).times(item.unitCost);
            subtotal = subtotal.plus(itemTotal);
        }
        const discountAmount = new library_1.Decimal(poData.discountAmount || 0);
        const taxAmount = new library_1.Decimal(poData.taxAmount || 0);
        const total = subtotal.minus(discountAmount).plus(taxAmount);
        const po = await this.prisma.purchaseOrder.create({
            data: {
                orderNumber: poData.orderNumber,
                supplierId: poData.supplierId,
                createdById: poData.createdById,
                status: 'DRAFT',
                subtotal: subtotal.toDecimalPlaces(2),
                discountAmount: discountAmount.toDecimalPlaces(2),
                taxAmount: taxAmount.toDecimalPlaces(2),
                total: total.toDecimalPlaces(2),
                remainingAmount: total.toDecimalPlaces(2),
                paymentStatus: 'UNPAID',
                expectedAt: poData.expectedAt,
                notes: poData.notes,
                items: {
                    create: itemsData.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        receivedQuantity: 0,
                        unitCost: new library_1.Decimal(item.unitCost),
                        total: new library_1.Decimal(item.quantity).times(item.unitCost),
                        expiryDate: item.expiryDate,
                    })),
                },
            },
            include: {
                supplier: true,
                createdBy: true,
                items: true,
            },
        });
        return this.mapToIPurchaseOrder(po);
    }
    async update(id, data) {
        const po = await this.prisma.purchaseOrder.update({
            where: { id },
            data: {
                discountAmount: data.discountAmount !== undefined ? new library_1.Decimal(data.discountAmount) : undefined,
                taxAmount: data.taxAmount !== undefined ? new library_1.Decimal(data.taxAmount) : undefined,
                expectedAt: data.expectedAt,
                notes: data.notes,
                updatedAt: new Date(),
            },
            include: {
                supplier: true,
                createdBy: true,
                approvedBy: true,
                items: { where: { deletedAt: null } },
                payments: { where: { deletedAt: null } },
            },
        });
        return this.mapToIPurchaseOrder(po);
    }
    async delete(id) {
        await this.prisma.purchaseOrder.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async restore(id) {
        const po = await this.prisma.purchaseOrder.update({
            where: { id },
            data: { deletedAt: null },
            include: {
                supplier: true,
                createdBy: true,
                items: { where: { deletedAt: null } },
            },
        });
        return this.mapToIPurchaseOrder(po);
    }
    // ============================================================
    // Status Transitions
    // ============================================================
    async updateStatus(id, status) {
        const po = await this.prisma.purchaseOrder.update({
            where: { id },
            data: { status: status },
            include: {
                supplier: true,
                createdBy: true,
                items: { where: { deletedAt: null } },
            },
        });
        return this.mapToIPurchaseOrder(po);
    }
    async approve(id, approvedById) {
        const po = await this.prisma.purchaseOrder.update({
            where: { id },
            data: {
                approvedById,
                status: 'ORDERED',
                orderedAt: new Date(),
            },
            include: {
                supplier: true,
                createdBy: true,
                approvedBy: true,
                items: { where: { deletedAt: null } },
            },
        });
        return this.mapToIPurchaseOrder(po);
    }
    // ============================================================
    // Items Management
    // ============================================================
    async getItems(purchaseOrderId) {
        const items = await this.prisma.purchaseOrderItem.findMany({
            where: {
                purchaseOrderId,
                deletedAt: null,
            },
            include: { product: true },
        });
        return items.map((item) => this.mapToIPurchaseOrderItem(item));
    }
    async addItem(purchaseOrderId, item) {
        const newItem = await this.prisma.purchaseOrderItem.create({
            data: {
                purchaseOrderId,
                productId: item.productId,
                quantity: item.quantity,
                receivedQuantity: 0,
                unitCost: new library_1.Decimal(item.unitCost),
                total: new library_1.Decimal(item.quantity).times(item.unitCost),
                expiryDate: item.expiryDate,
            },
            include: { product: true },
        });
        return this.mapToIPurchaseOrderItem(newItem);
    }
    async updateItem(itemId, data) {
        const item = await this.prisma.purchaseOrderItem.update({
            where: { id: itemId },
            data: {
                quantity: data.quantity,
                unitCost: data.unitCost !== undefined ? new library_1.Decimal(data.unitCost) : undefined,
                total: data.quantity && data.unitCost
                    ? new library_1.Decimal(data.quantity).times(data.unitCost)
                    : undefined,
                expiryDate: data.expiryDate,
                updatedAt: new Date(),
            },
            include: { product: true },
        });
        return this.mapToIPurchaseOrderItem(item);
    }
    async removeItem(itemId) {
        await this.prisma.purchaseOrderItem.update({
            where: { id: itemId },
            data: { deletedAt: new Date() },
        });
    }
    async getItemById(itemId) {
        const item = await this.prisma.purchaseOrderItem.findUnique({
            where: { id: itemId },
            include: { product: true },
        });
        return item ? this.mapToIPurchaseOrderItem(item) : null;
    }
    async receiveItems(itemId, receivedQuantity) {
        const item = await this.prisma.purchaseOrderItem.update({
            where: { id: itemId },
            data: { receivedQuantity },
            include: { product: true },
        });
        return this.mapToIPurchaseOrderItem(item);
    }
    // ============================================================
    // Payments Management
    // ============================================================
    async getPayments(purchaseOrderId) {
        const payments = await this.prisma.purchasePayment.findMany({
            where: {
                purchaseOrderId,
                deletedAt: null,
            },
            include: { receivedBy: true },
        });
        return payments.map((p) => this.mapToIPurchasePayment(p));
    }
    async addPayment(purchaseOrderId, data) {
        const payment = await this.prisma.purchasePayment.create({
            data: {
                purchaseOrderId,
                supplierId: (await this.prisma.purchaseOrder.findUnique({ where: { id: purchaseOrderId } }))
                    ?.supplierId,
                amount: new library_1.Decimal(data.amount),
                method: data.method,
                reference: data.reference,
                notes: data.notes,
                receivedById: data.receivedById,
                paidAt: new Date(),
            },
            include: { receivedBy: true },
        });
        return this.mapToIPurchasePayment(payment);
    }
    async getPaymentById(paymentId) {
        const payment = await this.prisma.purchasePayment.findUnique({
            where: { id: paymentId },
            include: { receivedBy: true },
        });
        return payment ? this.mapToIPurchasePayment(payment) : null;
    }
    // ============================================================
    // Calculations
    // ============================================================
    async calculateTotals(purchaseOrderId) {
        const po = await this.prisma.purchaseOrder.findUnique({
            where: { id: purchaseOrderId },
        });
        if (!po)
            return { subtotal: 0, total: 0 };
        return {
            subtotal: Number(po.subtotal),
            total: Number(po.total),
        };
    }
    // ============================================================
    // Search
    // ============================================================
    async search(query, options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const [orders, total] = await Promise.all([
            this.prisma.purchaseOrder.findMany({
                where: {
                    deletedAt: null,
                    OR: [
                        { orderNumber: { contains: query, mode: 'insensitive' } },
                        { supplier: { name: { contains: query, mode: 'insensitive' } } },
                        { notes: { contains: query, mode: 'insensitive' } },
                    ],
                },
                include: {
                    supplier: true,
                    createdBy: true,
                    items: { where: { deletedAt: null } },
                },
                skip,
                take: limit,
                orderBy: { orderedAt: 'desc' },
            }),
            this.prisma.purchaseOrder.count({
                where: {
                    deletedAt: null,
                    OR: [
                        { orderNumber: { contains: query, mode: 'insensitive' } },
                        { supplier: { name: { contains: query, mode: 'insensitive' } } },
                        { notes: { contains: query, mode: 'insensitive' } },
                    ],
                },
            }),
        ]);
        return {
            orders: orders.map((po) => this.mapToIPurchaseOrder(po)),
            total,
        };
    }
    // ============================================================
    // Helper Methods
    // ============================================================
    mapToIPurchaseOrder(po) {
        return {
            id: po.id,
            orderNumber: po.orderNumber,
            supplierId: po.supplierId,
            createdById: po.createdById,
            approvedById: po.approvedById,
            status: po.status,
            subtotal: Number(po.subtotal),
            discountAmount: Number(po.discountAmount),
            taxAmount: Number(po.taxAmount),
            total: Number(po.total),
            paidAmount: Number(po.paidAmount),
            remainingAmount: Number(po.remainingAmount),
            paymentStatus: po.paymentStatus,
            orderedAt: po.orderedAt,
            expectedAt: po.expectedAt,
            receivedAt: po.receivedAt,
            notes: po.notes,
            localId: po.localId,
            isSynced: po.isSynced,
            syncedAt: po.syncedAt,
            createdAt: po.createdAt,
            updatedAt: po.updatedAt,
            deletedAt: po.deletedAt,
        };
    }
    mapToIPurchaseOrderItem(item) {
        return {
            id: item.id,
            purchaseOrderId: item.purchaseOrderId,
            productId: item.productId,
            quantity: item.quantity,
            receivedQuantity: item.receivedQuantity,
            unitCost: Number(item.unitCost),
            total: Number(item.total),
            expiryDate: item.expiryDate,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            deletedAt: item.deletedAt,
        };
    }
    mapToIPurchasePayment(payment) {
        return {
            id: payment.id,
            purchaseOrderId: payment.purchaseOrderId,
            supplierId: payment.supplierId,
            amount: Number(payment.amount),
            method: payment.method,
            reference: payment.reference,
            notes: payment.notes,
            receivedById: payment.receivedById,
            paidAt: payment.paidAt,
            localId: payment.localId,
            isSynced: payment.isSynced,
            syncedAt: payment.syncedAt,
            createdAt: payment.createdAt,
            deletedAt: payment.deletedAt,
        };
    }
}
exports.PurchaseOrderRepository = PurchaseOrderRepository;
//# sourceMappingURL=PurchaseOrderRepository.js.map