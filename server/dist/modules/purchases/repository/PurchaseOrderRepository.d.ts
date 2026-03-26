import { PrismaClient } from '@prisma/client';
import { IPurchaseOrder, IPurchaseOrderRepository, IPurchaseOrderItem, IPurchasePayment, ICreatePurchaseOrderData, IUpdatePurchaseOrderData, IUpdatePurchaseOrderItemData, ICreatePaymentData, IQueryOptions } from '../interfaces';
export declare class PurchaseOrderRepository implements IPurchaseOrderRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    findById(id: string): Promise<IPurchaseOrder | null>;
    findByOrderNumber(orderNumber: string): Promise<IPurchaseOrder | null>;
    findBySupplierId(supplierId: string, options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    findByStatus(status: string, options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    findAll(options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    create(data: ICreatePurchaseOrderData): Promise<IPurchaseOrder>;
    update(id: string, data: IUpdatePurchaseOrderData): Promise<IPurchaseOrder>;
    delete(id: string): Promise<void>;
    restore(id: string): Promise<IPurchaseOrder>;
    updateStatus(id: string, status: string): Promise<IPurchaseOrder>;
    approve(id: string, approvedById: string): Promise<IPurchaseOrder>;
    getItems(purchaseOrderId: string): Promise<IPurchaseOrderItem[]>;
    addItem(purchaseOrderId: string, item: any): Promise<IPurchaseOrderItem>;
    updateItem(itemId: string, data: IUpdatePurchaseOrderItemData): Promise<IPurchaseOrderItem>;
    removeItem(itemId: string): Promise<void>;
    getItemById(itemId: string): Promise<IPurchaseOrderItem | null>;
    receiveItems(itemId: string, receivedQuantity: number): Promise<IPurchaseOrderItem>;
    getPayments(purchaseOrderId: string): Promise<IPurchasePayment[]>;
    addPayment(purchaseOrderId: string, data: ICreatePaymentData): Promise<IPurchasePayment>;
    getPaymentById(paymentId: string): Promise<IPurchasePayment | null>;
    calculateTotals(purchaseOrderId: string): Promise<{
        subtotal: number;
        total: number;
    }>;
    search(query: string, options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    private mapToIPurchaseOrder;
    private mapToIPurchaseOrderItem;
    private mapToIPurchasePayment;
}
//# sourceMappingURL=PurchaseOrderRepository.d.ts.map