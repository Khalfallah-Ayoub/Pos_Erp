import { PrismaClient } from '@prisma/client';
import {
  IPurchaseOrder,
  IPurchaseOrderRepository,
  IPurchaseOrderItem,
  IPurchasePayment,
  ICreatePurchaseOrderData,
  IUpdatePurchaseOrderData,
  IUpdatePurchaseOrderItemData,
  ICreatePaymentData,
  IQueryOptions,
} from '../interfaces';
import { Decimal } from '@prisma/client/runtime/library';

export class PurchaseOrderRepository implements IPurchaseOrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // ============================================================
  // Purchase Orders - Basic Operations
  // ============================================================

  async findById(id: string): Promise<IPurchaseOrder | null> {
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

  async findByOrderNumber(orderNumber: string): Promise<IPurchaseOrder | null> {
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

  async findBySupplierId(
    supplierId: string,
    options?: IQueryOptions
  ): Promise<{ orders: IPurchaseOrder[]; total: number }> {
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

  async findByStatus(
    status: string,
    options?: IQueryOptions
  ): Promise<{ orders: IPurchaseOrder[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where: {
          status: status as any,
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
          status: status as any,
          deletedAt: null,
        },
      }),
    ]);

    return {
      orders: orders.map((po) => this.mapToIPurchaseOrder(po)),
      total,
    };
  }

  async findAll(options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }> {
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

  async create(data: ICreatePurchaseOrderData): Promise<IPurchaseOrder> {
    const { items: itemsData, ...poData } = data;

    // Calculate totals
    let subtotal = new Decimal(0);
    for (const item of itemsData) {
      const itemTotal = new Decimal(item.quantity).times(item.unitCost);
      subtotal = subtotal.plus(itemTotal);
    }

    const discountAmount = new Decimal(poData.discountAmount || 0);
    const taxAmount = new Decimal(poData.taxAmount || 0);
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
            unitCost: new Decimal(item.unitCost),
            total: new Decimal(item.quantity).times(item.unitCost),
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

  async update(id: string, data: IUpdatePurchaseOrderData): Promise<IPurchaseOrder> {
    const po = await this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        discountAmount: data.discountAmount !== undefined ? new Decimal(data.discountAmount) : undefined,
        taxAmount: data.taxAmount !== undefined ? new Decimal(data.taxAmount) : undefined,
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

  async delete(id: string): Promise<void> {
    await this.prisma.purchaseOrder.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<IPurchaseOrder> {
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

  async updateStatus(id: string, status: string): Promise<IPurchaseOrder> {
    const po = await this.prisma.purchaseOrder.update({
      where: { id },
      data: { status: status as any },
      include: {
        supplier: true,
        createdBy: true,
        items: { where: { deletedAt: null } },
      },
    });

    return this.mapToIPurchaseOrder(po);
  }

  async approve(id: string, approvedById: string): Promise<IPurchaseOrder> {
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

  async getItems(purchaseOrderId: string): Promise<IPurchaseOrderItem[]> {
    const items = await this.prisma.purchaseOrderItem.findMany({
      where: {
        purchaseOrderId,
        deletedAt: null,
      },
      include: { product: true },
    });

    return items.map((item) => this.mapToIPurchaseOrderItem(item));
  }

  async addItem(purchaseOrderId: string, item: any): Promise<IPurchaseOrderItem> {
    const newItem = await this.prisma.purchaseOrderItem.create({
      data: {
        purchaseOrderId,
        productId: item.productId,
        quantity: item.quantity,
        receivedQuantity: 0,
        unitCost: new Decimal(item.unitCost),
        total: new Decimal(item.quantity).times(item.unitCost),
        expiryDate: item.expiryDate,
      },
      include: { product: true },
    });

    return this.mapToIPurchaseOrderItem(newItem);
  }

  async updateItem(itemId: string, data: IUpdatePurchaseOrderItemData): Promise<IPurchaseOrderItem> {
    const item = await this.prisma.purchaseOrderItem.update({
      where: { id: itemId },
      data: {
        quantity: data.quantity,
        unitCost: data.unitCost !== undefined ? new Decimal(data.unitCost) : undefined,
        total:
          data.quantity && data.unitCost
            ? new Decimal(data.quantity).times(data.unitCost)
            : undefined,
        expiryDate: data.expiryDate,
        updatedAt: new Date(),
      },
      include: { product: true },
    });

    return this.mapToIPurchaseOrderItem(item);
  }

  async removeItem(itemId: string): Promise<void> {
    await this.prisma.purchaseOrderItem.update({
      where: { id: itemId },
      data: { deletedAt: new Date() },
    });
  }

  async getItemById(itemId: string): Promise<IPurchaseOrderItem | null> {
    const item = await this.prisma.purchaseOrderItem.findUnique({
      where: { id: itemId },
      include: { product: true },
    });

    return item ? this.mapToIPurchaseOrderItem(item) : null;
  }

  async receiveItems(itemId: string, receivedQuantity: number): Promise<IPurchaseOrderItem> {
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

  async getPayments(purchaseOrderId: string): Promise<IPurchasePayment[]> {
    const payments = await this.prisma.purchasePayment.findMany({
      where: {
        purchaseOrderId,
        deletedAt: null,
      },
      include: { receivedBy: true },
    });

    return payments.map((p) => this.mapToIPurchasePayment(p));
  }

  async addPayment(purchaseOrderId: string, data: ICreatePaymentData): Promise<IPurchasePayment> {
    const payment = await this.prisma.purchasePayment.create({
      data: {
        purchaseOrderId,
        supplierId: (await this.prisma.purchaseOrder.findUnique({ where: { id: purchaseOrderId } }))
          ?.supplierId as string,
        amount: new Decimal(data.amount),
        method: data.method as any,
        reference: data.reference,
        notes: data.notes,
        receivedById: data.receivedById,
        paidAt: new Date(),
      },
      include: { receivedBy: true },
    });

    return this.mapToIPurchasePayment(payment);
  }

  async getPaymentById(paymentId: string): Promise<IPurchasePayment | null> {
    const payment = await this.prisma.purchasePayment.findUnique({
      where: { id: paymentId },
      include: { receivedBy: true },
    });

    return payment ? this.mapToIPurchasePayment(payment) : null;
  }

  // ============================================================
  // Calculations
  // ============================================================

  async calculateTotals(purchaseOrderId: string): Promise<{ subtotal: number; total: number }> {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: purchaseOrderId },
    });

    if (!po) return { subtotal: 0, total: 0 };

    return {
      subtotal: Number(po.subtotal),
      total: Number(po.total),
    };
  }

  // ============================================================
  // Search
  // ============================================================

  async search(query: string, options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }> {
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

  private mapToIPurchaseOrder(po: any): IPurchaseOrder {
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

  private mapToIPurchaseOrderItem(item: any): IPurchaseOrderItem {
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

  private mapToIPurchasePayment(payment: any): IPurchasePayment {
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
