import {
  IPurchaseOrder,
  IPurchaseOrderService,
  IPurchaseOrderRepository,
  ICreatePurchaseOrderData,
  IUpdatePurchaseOrderData,
  IUpdatePurchaseOrderItemData,
  ICreatePaymentData,
  IQueryOptions,
  IPurchaseOrderItem,
  IPurchasePayment,
} from '../interfaces';
import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  PurchaseOrderNotFoundError,
  PurchaseOrderNumberAlreadyExistsError,
  SupplierNotFoundError,
  ProductNotFoundError,
  InvalidPurchaseOrderStatusError,
  InvalidQuantityError,
  PurchaseOrderItemNotFoundError,
  PaymentAmountExceedsError,
  UserNotFoundError,
  InvalidPurchaseOrderTransitionError,
  PurchaseOrderAlreadyReceivedError,
  EmptyPurchaseOrderError,
} from '../exceptions/PurchaseOrderExceptions';

export class PurchaseOrderService implements IPurchaseOrderService {
  constructor(
    private readonly repository: IPurchaseOrderRepository,
    private readonly prisma: PrismaClient
  ) {}

  // ============================================================
  // Create Purchase Order
  // ============================================================

  async createPurchaseOrder(data: ICreatePurchaseOrderData): Promise<IPurchaseOrder> {
    // Validate supplier exists
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: data.supplierId },
    });
    if (!supplier) {
      throw new SupplierNotFoundError(data.supplierId);
    }

    // Validate createdBy exists
    const user = await this.prisma.user.findUnique({
      where: { id: data.createdById },
    });
    if (!user) {
      throw new UserNotFoundError(data.createdById);
    }

    // Validate order number is unique
    const existing = await this.repository.findByOrderNumber(data.orderNumber);
    if (existing) {
      throw new PurchaseOrderNumberAlreadyExistsError(data.orderNumber);
    }

    // Validate all products exist
    for (const item of data.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        throw new ProductNotFoundError(item.productId);
      }

      // Validate quantities
      if (item.quantity <= 0) {
        throw new InvalidQuantityError('Quantity must be positive');
      }

      if (item.unitCost <= 0) {
        throw new InvalidQuantityError('Unit cost must be positive');
      }
    }

    return this.repository.create(data);
  }

  // ============================================================
  // Get Purchase Order
  // ============================================================

  async getPurchaseOrder(id: string): Promise<IPurchaseOrder> {
    const po = await this.repository.findById(id);
    if (!po) {
      throw new PurchaseOrderNotFoundError(id);
    }
    return po;
  }

  async getPurchaseOrderWithDetails(id: string): Promise<any> {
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
      throw new PurchaseOrderNotFoundError(id);
    }

    return po;
  }

  // ============================================================
  // Get All Purchase Orders
  // ============================================================

  async getAllPurchaseOrders(options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }> {
    return this.repository.findAll(options);
  }

  // ============================================================
  // Update Purchase Order
  // ============================================================

  async updatePurchaseOrder(id: string, data: IUpdatePurchaseOrderData): Promise<IPurchaseOrder> {
    const po = await this.getPurchaseOrder(id);

    // Can only update if status is DRAFT
    if (po.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStatusError(
        'Can only update purchase orders in DRAFT status'
      );
    }

    return this.repository.update(id, data);
  }

  // ============================================================
  // Delete Purchase Order
  // ============================================================

  async deletePurchaseOrder(id: string): Promise<void> {
    const po = await this.getPurchaseOrder(id);

    if (po.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStatusError(
        'Can only delete purchase orders in DRAFT status'
      );
    }

    await this.repository.delete(id);
  }

  // ============================================================
  // Restore Purchase Order
  // ============================================================

  async restorePurchaseOrder(id: string): Promise<IPurchaseOrder> {
    return this.repository.restore(id);
  }

  // ============================================================
  // Status Transitions
  // ============================================================

  async orderPurchaseOrder(id: string, approvedById?: string): Promise<IPurchaseOrder> {
    const po = await this.getPurchaseOrder(id);

    // Validate transition
    if (po.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderTransitionError(po.status, 'ORDERED');
    }

    // Validate PO has items
    const items = await this.repository.getItems(id);
    if (items.length === 0) {
      throw new EmptyPurchaseOrderError();
    }

    if (approvedById) {
      const user = await this.prisma.user.findUnique({
        where: { id: approvedById },
      });
      if (!user) {
        throw new UserNotFoundError(approvedById);
      }

      return this.repository.approve(id, approvedById);
    }

    return this.repository.updateStatus(id, 'ORDERED');
  }

  async receivePurchaseOrder(id: string): Promise<IPurchaseOrder> {
    const po = await this.getPurchaseOrder(id);

    // Validate transition
    if (po.status === 'RECEIVED' || po.status === 'CANCELLED') {
      throw new InvalidPurchaseOrderTransitionError(po.status, 'RECEIVED');
    }

    const receivedAt = new Date();
    return this.repository.updateStatus(id, 'RECEIVED');
  }

  async cancelPurchaseOrder(id: string): Promise<IPurchaseOrder> {
    const po = await this.getPurchaseOrder(id);

    if (po.status === 'RECEIVED' || po.status === 'CANCELLED') {
      throw new InvalidPurchaseOrderTransitionError(po.status, 'CANCELLED');
    }

    return this.repository.updateStatus(id, 'CANCELLED');
  }

  async approvePurchaseOrder(id: string, approvedById: string): Promise<IPurchaseOrder> {
    const po = await this.getPurchaseOrder(id);

    // Validate user exists
    const user = await this.prisma.user.findUnique({
      where: { id: approvedById },
    });
    if (!user) {
      throw new UserNotFoundError(approvedById);
    }

    // Can only approve if in DRAFT
    if (po.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStatusError(
        'Can only approve purchase orders in DRAFT status'
      );
    }

    return this.repository.approve(id, approvedById);
  }

  // ============================================================
  // Items Management
  // ============================================================

  async getPurchaseOrderItems(purchaseOrderId: string): Promise<IPurchaseOrderItem[]> {
    const po = await this.getPurchaseOrder(purchaseOrderId);
    return this.repository.getItems(purchaseOrderId);
  }

  async addPurchaseOrderItem(purchaseOrderId: string, item: ICreatePurchaseOrderData['items'][0]): Promise<IPurchaseOrderItem> {
    const po = await this.getPurchaseOrder(purchaseOrderId);

    // Can only add items if status is DRAFT
    if (po.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStatusError(
        'Can only add items to purchase orders in DRAFT status'
      );
    }

    // Validate product exists
    const product = await this.prisma.product.findUnique({
      where: { id: item.productId },
    });
    if (!product) {
      throw new ProductNotFoundError(item.productId);
    }

    // Validate quantities
    if (item.quantity <= 0) {
      throw new InvalidQuantityError('Quantity must be positive');
    }

    if (item.unitCost <= 0) {
      throw new InvalidQuantityError('Unit cost must be positive');
    }

    return this.repository.addItem(purchaseOrderId, item);
  }

  async updatePurchaseOrderItem(
    purchaseOrderId: string,
    itemId: string,
    data: IUpdatePurchaseOrderItemData
  ): Promise<IPurchaseOrderItem> {
    const po = await this.getPurchaseOrder(purchaseOrderId);

    // Can only update items if status is DRAFT
    if (po.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStatusError(
        'Can only update items in purchase orders with DRAFT status'
      );
    }

    // Validate item exists and belongs to this PO
    const item = await this.repository.getItemById(itemId);
    if (!item || item.purchaseOrderId !== purchaseOrderId) {
      throw new PurchaseOrderItemNotFoundError(itemId);
    }

    // Validate quantities if provided
    if (data.quantity !== undefined && data.quantity <= 0) {
      throw new InvalidQuantityError('Quantity must be positive');
    }

    if (data.unitCost !== undefined && data.unitCost <= 0) {
      throw new InvalidQuantityError('Unit cost must be positive');
    }

    return this.repository.updateItem(itemId, data);
  }

  async removePurchaseOrderItem(purchaseOrderId: string, itemId: string): Promise<void> {
    const po = await this.getPurchaseOrder(purchaseOrderId);

    // Can only remove items if status is DRAFT
    if (po.status !== 'DRAFT') {
      throw new InvalidPurchaseOrderStatusError(
        'Can only remove items from purchase orders in DRAFT status'
      );
    }

    // Validate item exists and belongs to this PO
    const item = await this.repository.getItemById(itemId);
    if (!item || item.purchaseOrderId !== purchaseOrderId) {
      throw new PurchaseOrderItemNotFoundError(itemId);
    }

    await this.repository.removeItem(itemId);
  }

  async receiveItemQuantity(itemId: string, receivedQuantity: number): Promise<IPurchaseOrderItem> {
    // Validate item exists
    const item = await this.repository.getItemById(itemId);
    if (!item) {
      throw new PurchaseOrderItemNotFoundError(itemId);
    }

    // Validate received quantity
    if (receivedQuantity < 0 || receivedQuantity > item.quantity) {
      throw new InvalidQuantityError(
        `Received quantity must be between 0 and ${item.quantity}`
      );
    }

    return this.repository.receiveItems(itemId, receivedQuantity);
  }

  // ============================================================
  // Payments Management
  // ============================================================

  async getPurchaseOrderPayments(purchaseOrderId: string): Promise<IPurchasePayment[]> {
    const po = await this.getPurchaseOrder(purchaseOrderId);
    return this.repository.getPayments(purchaseOrderId);
  }

  async recordPayment(purchaseOrderId: string, data: ICreatePaymentData): Promise<IPurchasePayment> {
    const po = await this.getPurchaseOrder(purchaseOrderId);

    // Validate payment amount
    if (data.amount <= 0) {
      throw new InvalidQuantityError('Payment amount must be positive');
    }

    if (data.amount > Number(po.remainingAmount)) {
      throw new PaymentAmountExceedsError(
        `Payment amount cannot exceed remaining amount of ${po.remainingAmount}`
      );
    }

    // Validate user if provided
    if (data.receivedById) {
      const user = await this.prisma.user.findUnique({
        where: { id: data.receivedById },
      });
      if (!user) {
        throw new UserNotFoundError(data.receivedById);
      }
    }

    const payment = await this.repository.addPayment(purchaseOrderId, data);

    // Update PO payment status
    const newPaidAmount = Number(po.paidAmount) + data.amount;
    const newRemainingAmount = Number(po.total) - newPaidAmount;
    const newPaymentStatus =
      newRemainingAmount === 0
        ? 'PAID'
        : newPaidAmount > 0
          ? 'PARTIALLY_PAID'
          : 'UNPAID';

    await this.prisma.purchaseOrder.update({
      where: { id: purchaseOrderId },
      data: {
        paidAmount: new Decimal(newPaidAmount),
        remainingAmount: new Decimal(newRemainingAmount),
        paymentStatus: newPaymentStatus as any,
      },
    });

    // Update supplier balance
    await this.prisma.supplier.update({
      where: { id: po.supplierId },
      data: {
        balance: {
          increment: new Decimal(data.amount),
        },
      },
    });

    return payment;
  }

  // ============================================================
  // Filters
  // ============================================================

  async getPurchaseOrdersBySupplier(
    supplierId: string,
    options?: IQueryOptions
  ): Promise<{ orders: IPurchaseOrder[]; total: number }> {
    // Validate supplier exists
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: supplierId },
    });
    if (!supplier) {
      throw new SupplierNotFoundError(supplierId);
    }

    return this.repository.findBySupplierId(supplierId, options);
  }

  async getPurchaseOrdersByStatus(
    status: string,
    options?: IQueryOptions
  ): Promise<{ orders: IPurchaseOrder[]; total: number }> {
    const validStatuses = ['DRAFT', 'ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      throw new InvalidPurchaseOrderStatusError(`Invalid status: ${status}`);
    }

    return this.repository.findByStatus(status, options);
  }

  async searchPurchaseOrders(
    query: string,
    options?: IQueryOptions
  ): Promise<{ orders: IPurchaseOrder[]; total: number }> {
    if (query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    return this.repository.search(query, options);
  }

  // ============================================================
  // Analytics
  // ============================================================

  async getAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const query: any = {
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

    const [totalPOs, draftCount, orderedCount, receivedCount, cancelledCount, totalSpent] =
      await Promise.all([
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
