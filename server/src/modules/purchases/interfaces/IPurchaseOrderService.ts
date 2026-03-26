import {
  IPurchaseOrder,
  IPurchaseOrderItem,
  IPurchasePayment,
  ICreatePurchaseOrderData,
  IUpdatePurchaseOrderData,
  IUpdatePurchaseOrderItemData,
  ICreatePaymentData,
} from './IPurchaseOrder';

export interface IQueryOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface IPurchaseOrderRepository {
  // Purchase Orders
  findById(id: string): Promise<IPurchaseOrder | null>;
  findByOrderNumber(orderNumber: string): Promise<IPurchaseOrder | null>;
  findBySupplierId(supplierId: string, options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;
  findByStatus(status: string, options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;
  findAll(options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;
  create(data: ICreatePurchaseOrderData): Promise<IPurchaseOrder>;
  update(id: string, data: IUpdatePurchaseOrderData): Promise<IPurchaseOrder>;
  delete(id: string): Promise<void>;
  restore(id: string): Promise<IPurchaseOrder>;

  // Status transitions
  updateStatus(id: string, status: string): Promise<IPurchaseOrder>;
  approve(id: string, approvedById: string): Promise<IPurchaseOrder>;

  // Items
  getItems(purchaseOrderId: string): Promise<IPurchaseOrderItem[]>;
  addItem(purchaseOrderId: string, item: ICreatePurchaseOrderData['items'][0]): Promise<IPurchaseOrderItem>;
  updateItem(itemId: string, data: IUpdatePurchaseOrderItemData): Promise<IPurchaseOrderItem>;
  removeItem(itemId: string): Promise<void>;
  getItemById(itemId: string): Promise<IPurchaseOrderItem | null>;
  receiveItems(itemId: string, receivedQuantity: number): Promise<IPurchaseOrderItem>;

  // Payments
  getPayments(purchaseOrderId: string): Promise<IPurchasePayment[]>;
  addPayment(purchaseOrderId: string, data: ICreatePaymentData): Promise<IPurchasePayment>;
  getPaymentById(paymentId: string): Promise<IPurchasePayment | null>;

  // Calculations
  calculateTotals(purchaseOrderId: string): Promise<{ subtotal: number; total: number }>;

  // Search
  search(query: string, options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;
}

export interface IPurchaseOrderService {
  // Purchase Orders
  createPurchaseOrder(data: ICreatePurchaseOrderData): Promise<IPurchaseOrder>;
  getPurchaseOrder(id: string): Promise<IPurchaseOrder>;
  getPurchaseOrderWithDetails(id: string): Promise<any>;
  getAllPurchaseOrders(options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;
  updatePurchaseOrder(id: string, data: IUpdatePurchaseOrderData): Promise<IPurchaseOrder>;
  deletePurchaseOrder(id: string): Promise<void>;
  restorePurchaseOrder(id: string): Promise<IPurchaseOrder>;

  // Status transitions
  orderPurchaseOrder(id: string, approvedById?: string): Promise<IPurchaseOrder>;
  receivePurchaseOrder(id: string): Promise<IPurchaseOrder>;
  cancelPurchaseOrder(id: string): Promise<IPurchaseOrder>;
  approvePurchaseOrder(id: string, approvedById: string): Promise<IPurchaseOrder>;

  // Items
  getPurchaseOrderItems(purchaseOrderId: string): Promise<IPurchaseOrderItem[]>;
  addPurchaseOrderItem(purchaseOrderId: string, item: ICreatePurchaseOrderData['items'][0]): Promise<IPurchaseOrderItem>;
  updatePurchaseOrderItem(purchaseOrderId: string, itemId: string, data: IUpdatePurchaseOrderItemData): Promise<IPurchaseOrderItem>;
  removePurchaseOrderItem(purchaseOrderId: string, itemId: string): Promise<void>;
  receiveItemQuantity(itemId: string, receivedQuantity: number): Promise<IPurchaseOrderItem>;

  // Payments
  getPurchaseOrderPayments(purchaseOrderId: string): Promise<IPurchasePayment[]>;
  recordPayment(purchaseOrderId: string, data: ICreatePaymentData): Promise<IPurchasePayment>;

  // Filters
  getPurchaseOrdersBySupplier(supplierId: string, options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;
  getPurchaseOrdersByStatus(status: string, options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;
  searchPurchaseOrders(query: string, options?: IQueryOptions): Promise<{ orders: IPurchaseOrder[]; total: number }>;

  // Analytics
  getAnalytics(startDate?: Date, endDate?: Date): Promise<any>;
}
