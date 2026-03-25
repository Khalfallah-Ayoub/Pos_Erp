"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockAlertResponseDto = exports.StockMovementResponseDto = exports.StockBalanceResponseDto = void 0;
/**
 * Stock Balance Response DTO
 */
class StockBalanceResponseDto {
    id;
    productId;
    productName;
    code;
    costPrice;
    sellingPrice;
    unit;
    currentStock;
    minStock;
    maxStock;
    alertLevel;
    daysToStockout;
    value;
    constructor(balance) {
        this.id = balance.product.id;
        this.productId = balance.productId;
        this.productName = balance.product.name;
        this.code = balance.product.code;
        this.costPrice = Number(balance.product.costPrice);
        this.sellingPrice = Number(balance.product.sellingPrice);
        this.unit = balance.product.unit;
        this.currentStock = balance.currentStock;
        this.minStock = balance.minStock;
        this.maxStock = balance.maxStock;
        this.alertLevel = balance.alertLevel;
        this.daysToStockout = balance.daysToStockout;
        this.value = Number(balance.value);
    }
    static fromEntity(balance) {
        return new StockBalanceResponseDto(balance);
    }
    static fromEntities(balances) {
        return balances.map(b => new StockBalanceResponseDto(b));
    }
}
exports.StockBalanceResponseDto = StockBalanceResponseDto;
/**
 * Stock Movement Response DTO
 */
class StockMovementResponseDto {
    id;
    productId;
    type;
    quantity;
    previousStock;
    newStock;
    reason;
    reference;
    createdBy;
    createdAt;
    constructor(movement) {
        this.id = movement.id;
        this.productId = movement.productId;
        this.type = movement.type;
        this.quantity = movement.quantity;
        this.previousStock = movement.previousStock;
        this.newStock = movement.newStock;
        this.reason = movement.reason;
        this.reference = movement.reference;
        this.createdBy = movement.createdById;
        this.createdAt = movement.createdAt;
    }
    static fromEntity(movement) {
        return new StockMovementResponseDto(movement);
    }
    static fromEntities(movements) {
        return movements.map(m => new StockMovementResponseDto(m));
    }
}
exports.StockMovementResponseDto = StockMovementResponseDto;
/**
 * Stock Alert Response DTO
 */
class StockAlertResponseDto {
    productId;
    productName;
    currentStock;
    minStock;
    maxStock;
    level;
    message;
    daysToStockout;
    suggestedAction;
    constructor(alert) {
        this.productId = alert.productId;
        this.productName = alert.productName;
        this.currentStock = alert.currentStock;
        this.minStock = alert.minStock;
        this.maxStock = alert.maxStock;
        this.level = alert.level;
        this.message = alert.message;
        this.daysToStockout = alert.daysToStockout;
        this.suggestedAction = alert.suggestedAction;
    }
    static fromEntity(alert) {
        return new StockAlertResponseDto(alert);
    }
    static fromEntities(alerts) {
        return alerts.map(a => new StockAlertResponseDto(a));
    }
}
exports.StockAlertResponseDto = StockAlertResponseDto;
//# sourceMappingURL=response.dto.js.map