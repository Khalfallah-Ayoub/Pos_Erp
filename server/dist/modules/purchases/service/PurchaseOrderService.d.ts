import { IPurchaseOrder, IPurchaseOrderService, IPurchaseOrderRepository, ICreatePurchaseOrderData, IUpdatePurchaseOrderData, IUpdatePurchaseOrderItemData, ICreatePaymentData, IQueryOptions, IPurchaseOrderItem, IPurchasePayment } from '../interfaces';
import { PrismaClient } from '@prisma/client';
export declare class PurchaseOrderService implements IPurchaseOrderService {
    private readonly repository;
    private readonly prisma;
    constructor(repository: IPurchaseOrderRepository, prisma: PrismaClient);
    createPurchaseOrder(data: ICreatePurchaseOrderData): Promise<IPurchaseOrder>;
    getPurchaseOrder(id: string): Promise<IPurchaseOrder>;
    getPurchaseOrderWithDetails(id: string): Promise<any>;
    getAllPurchaseOrders(options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    updatePurchaseOrder(id: string, data: IUpdatePurchaseOrderData): Promise<IPurchaseOrder>;
    deletePurchaseOrder(id: string): Promise<void>;
    restorePurchaseOrder(id: string): Promise<IPurchaseOrder>;
    orderPurchaseOrder(id: string, approvedById?: string): Promise<IPurchaseOrder>;
    receivePurchaseOrder(id: string): Promise<IPurchaseOrder>;
    cancelPurchaseOrder(id: string): Promise<IPurchaseOrder>;
    approvePurchaseOrder(id: string, approvedById: string): Promise<IPurchaseOrder>;
    getPurchaseOrderItems(purchaseOrderId: string): Promise<IPurchaseOrderItem[]>;
    addPurchaseOrderItem(purchaseOrderId: string, item: ICreatePurchaseOrderData['items'][0]): Promise<IPurchaseOrderItem>;
    updatePurchaseOrderItem(purchaseOrderId: string, itemId: string, data: IUpdatePurchaseOrderItemData): Promise<IPurchaseOrderItem>;
    removePurchaseOrderItem(purchaseOrderId: string, itemId: string): Promise<void>;
    receiveItemQuantity(itemId: string, receivedQuantity: number): Promise<IPurchaseOrderItem>;
    getPurchaseOrderPayments(purchaseOrderId: string): Promise<IPurchasePayment[]>;
    recordPayment(purchaseOrderId: string, data: ICreatePaymentData): Promise<IPurchasePayment>;
    getPurchaseOrdersBySupplier(supplierId: string, options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    getPurchaseOrdersByStatus(status: string, options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    searchPurchaseOrders(query: string, options?: IQueryOptions): Promise<{
        orders: IPurchaseOrder[];
        total: number;
    }>;
    getAnalytics(startDate?: Date, endDate?: Date): Promise<any>;
}
//# sourceMappingURL=PurchaseOrderService.d.ts.map