"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaleBalanceResponseDto = exports.SaleStatisticsResponseDto = exports.SaleItemResponseDto = exports.SaleWithItemsResponseDto = exports.SaleResponseDto = void 0;
/**
 * Sale response DTO
 * Converts database entities to API-safe response objects
 */
class SaleResponseDto {
    id;
    invoiceNumber;
    customerId;
    sellerId;
    shiftId;
    subtotal;
    discountAmount;
    discountPercent;
    taxAmount;
    total;
    paymentMethod;
    paidAmount;
    remainingAmount;
    status;
    notes;
    needsDelivery;
    createdAt;
    updatedAt;
    constructor(sale) {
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
    static fromEntity(sale) {
        return new SaleResponseDto(sale);
    }
    static fromEntities(sales) {
        return sales.map(sale => new SaleResponseDto(sale));
    }
}
exports.SaleResponseDto = SaleResponseDto;
/**
 * Sale with items response DTO
 */
class SaleWithItemsResponseDto extends SaleResponseDto {
    items;
    constructor(sale) {
        super(sale);
        this.items = sale.items ? sale.items.map(item => new SaleItemResponseDto(item)) : [];
    }
    static fromEntity(sale) {
        return new SaleWithItemsResponseDto(sale);
    }
    static fromEntities(sales) {
        return sales.map(sale => new SaleWithItemsResponseDto(sale));
    }
}
exports.SaleWithItemsResponseDto = SaleWithItemsResponseDto;
/**
 * Sale item response DTO
 */
class SaleItemResponseDto {
    id;
    saleId;
    productId;
    quantity;
    unitPrice;
    costPrice;
    originalCostPrice;
    discount;
    total;
    constructor(item) {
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
    static fromEntity(item) {
        return new SaleItemResponseDto(item);
    }
    static fromEntities(items) {
        return items.map(item => new SaleItemResponseDto(item));
    }
}
exports.SaleItemResponseDto = SaleItemResponseDto;
/**
 * Sale statistics response DTO
 */
class SaleStatisticsResponseDto {
    totalSales;
    totalQuantity;
    totalRevenue;
    totalCost;
    totalProfit;
    averageSaleValue;
    completedSales;
    cancelledSales;
    deferredSales;
    cashSales;
    constructor(stats) {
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
    static fromEntity(stats) {
        return new SaleStatisticsResponseDto(stats);
    }
}
exports.SaleStatisticsResponseDto = SaleStatisticsResponseDto;
/**
 * Sale balance response DTO
 */
class SaleBalanceResponseDto {
    totalAmount;
    paidAmount;
    remainingAmount;
    paymentMethod;
    status;
    constructor(balance) {
        this.totalAmount = Number(balance.totalAmount);
        this.paidAmount = Number(balance.paidAmount);
        this.remainingAmount = Number(balance.remainingAmount);
        this.paymentMethod = balance.paymentMethod;
        this.status = balance.status;
    }
    static fromEntity(balance) {
        return new SaleBalanceResponseDto(balance);
    }
}
exports.SaleBalanceResponseDto = SaleBalanceResponseDto;
//# sourceMappingURL=response.dto.js.map