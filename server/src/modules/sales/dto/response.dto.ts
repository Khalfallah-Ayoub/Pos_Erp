import { ISale, ISaleItem, ISaleStatistics, ISaleBalance } from '../interfaces';

/**
 * Sale response DTO
 * Converts database entities to API-safe response objects
 */
export class SaleResponseDto {
  id: string;
  invoiceNumber: string;
  customerId?: string | null;
  sellerId: string;
  shiftId?: string | null;
  subtotal: number;
  discountAmount: number;
  discountPercent?: number | null;
  taxAmount: number;
  total: number;
  paymentMethod: string;
  paidAmount: number;
  remainingAmount: number;
  status: string;
  notes?: string | null;
  needsDelivery: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(sale: ISale) {
    this.id = sale.id;
    this.invoiceNumber = sale.invoiceNumber;
    this.customerId = sale.customerId;
    this.sellerId = sale.sellerId;
    this.shiftId = sale.shiftId;
    this.subtotal = Number(sale.subtotal);
    this.discountAmount = Number(sale.discountAmount);
    this.discountPercent = sale.discountPercent ? Number(sale.discountPercent) : null;
    this.taxAmount = Number(sale.taxAmount);
    this.total = Number(sale.total);
    this.paymentMethod = sale.paymentMethod;
    this.paidAmount = Number(sale.paidAmount);
    this.remainingAmount = Number(sale.remainingAmount);
    this.status = sale.status;
    this.notes = sale.notes;
    this.needsDelivery = sale.needsDelivery;
    this.createdAt = sale.createdAt;
    this.updatedAt = sale.updatedAt;
  }

  static fromEntity(sale: ISale): SaleResponseDto {
    return new SaleResponseDto(sale);
  }

  static fromEntities(sales: ISale[]): SaleResponseDto[] {
    return sales.map(sale => new SaleResponseDto(sale));
  }
}

/**
 * Sale with items response DTO
 */
export class SaleWithItemsResponseDto extends SaleResponseDto {
  items: SaleItemResponseDto[];

  constructor(sale: ISale) {
    super(sale);
    this.items = sale.items ? sale.items.map(item => new SaleItemResponseDto(item)) : [];
  }

  static fromEntity(sale: ISale): SaleWithItemsResponseDto {
    return new SaleWithItemsResponseDto(sale);
  }

  static fromEntities(sales: ISale[]): SaleWithItemsResponseDto[] {
    return sales.map(sale => new SaleWithItemsResponseDto(sale));
  }
}

/**
 * Sale item response DTO
 */
export class SaleItemResponseDto {
  id: string;
  saleId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  originalCostPrice: number;
  discount: number;
  total: number;

  constructor(item: ISaleItem) {
    this.id = item.id;
    this.saleId = item.saleId;
    this.productId = item.productId;
    this.quantity = item.quantity;
    this.unitPrice = Number(item.unitPrice);
    this.costPrice = Number(item.costPrice);
    this.originalCostPrice = Number(item.originalCostPrice);
    this.discount = Number(item.discount);
    this.total = Number(item.total);
  }

  static fromEntity(item: ISaleItem): SaleItemResponseDto {
    return new SaleItemResponseDto(item);
  }

  static fromEntities(items: ISaleItem[]): SaleItemResponseDto[] {
    return items.map(item => new SaleItemResponseDto(item));
  }
}

/**
 * Sale statistics response DTO
 */
export class SaleStatisticsResponseDto {
  totalSales: number;
  totalQuantity: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  averageSaleValue: number;
  completedSales: number;
  cancelledSales: number;
  deferredSales: number;
  cashSales: number;

  constructor(stats: ISaleStatistics) {
    this.totalSales = stats.totalSales;
    this.totalQuantity = stats.totalQuantity;
    this.totalRevenue = Number(stats.totalRevenue);
    this.totalCost = Number(stats.totalCost);
    this.totalProfit = Number(stats.totalProfit);
    this.averageSaleValue = Number(stats.averageSaleValue);
    this.completedSales = stats.completedSales;
    this.cancelledSales = stats.cancelledSales;
    this.deferredSales = stats.deferredSales;
    this.cashSales = stats.cashSales;
  }

  static fromEntity(stats: ISaleStatistics): SaleStatisticsResponseDto {
    return new SaleStatisticsResponseDto(stats);
  }
}

/**
 * Sale balance response DTO
 */
export class SaleBalanceResponseDto {
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentMethod: string;
  status: string;

  constructor(balance: ISaleBalance) {
    this.totalAmount = Number(balance.totalAmount);
    this.paidAmount = Number(balance.paidAmount);
    this.remainingAmount = Number(balance.remainingAmount);
    this.paymentMethod = balance.paymentMethod;
    this.status = balance.status;
  }

  static fromEntity(balance: ISaleBalance): SaleBalanceResponseDto {
    return new SaleBalanceResponseDto(balance);
  }
}
