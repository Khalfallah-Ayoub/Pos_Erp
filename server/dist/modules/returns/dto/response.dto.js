"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReturnItemResponseDto = exports.ReturnResponseDto = void 0;
class ReturnResponseDto {
    id;
    returnNumber;
    saleId;
    customerId;
    processedById;
    reason;
    status;
    subtotal;
    discountAmount;
    totalRefund;
    refundMethod;
    restockToInventory;
    notes;
    itemCount;
    createdAt;
    updatedAt;
    constructor(data) {
        this.id = data.id;
        this.returnNumber = data.returnNumber;
        this.saleId = data.saleId;
        this.customerId = data.customerId;
        this.processedById = data.processedById;
        this.reason = data.reason;
        this.status = data.status;
        this.subtotal = this.decimalToNumber(data.subtotal);
        this.discountAmount = this.decimalToNumber(data.discountAmount);
        this.totalRefund = this.decimalToNumber(data.totalRefund);
        this.refundMethod = data.refundMethod;
        this.restockToInventory = data.restockToInventory ?? true;
        this.notes = data.notes;
        this.itemCount = data.items?.length ?? 0;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }
    decimalToNumber(value) {
        if (!value)
            return 0;
        if (typeof value === 'number')
            return value;
        return parseFloat(value.toString());
    }
    static fromEntity(data) {
        return new ReturnResponseDto(data);
    }
    static fromEntities(items) {
        return items.map(item => new ReturnResponseDto(item));
    }
}
exports.ReturnResponseDto = ReturnResponseDto;
class ReturnItemResponseDto {
    id;
    saleReturnId;
    saleItemId;
    productId;
    quantity;
    restockedQuantity;
    unitRefund;
    unitCostAtReturn;
    totalRefund;
    constructor(data) {
        this.id = data.id;
        this.saleReturnId = data.saleReturnId;
        this.saleItemId = data.saleItemId;
        this.productId = data.productId;
        this.quantity = data.quantity;
        this.restockedQuantity = data.restockedQuantity;
        this.unitRefund = this.decimalToNumber(data.unitRefund);
        this.unitCostAtReturn = this.decimalToNumber(data.unitCostAtReturn);
        this.totalRefund = this.decimalToNumber(data.totalRefund);
    }
    decimalToNumber(value) {
        if (typeof value === 'number')
            return value;
        return parseFloat(value.toString());
    }
    static fromEntity(data) {
        return new ReturnItemResponseDto(data);
    }
    static fromEntities(items) {
        return items.map(item => new ReturnItemResponseDto(item));
    }
}
exports.ReturnItemResponseDto = ReturnItemResponseDto;
//# sourceMappingURL=response.dto.js.map