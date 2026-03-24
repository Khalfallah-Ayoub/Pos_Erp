"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventorySummaryResponseDto = exports.ProductStatisticsResponseDto = exports.StockMovementResponseDto = exports.CategoryResponseDto = exports.ProductResponseDto = void 0;
/**
 * Product Response DTO
 */
class ProductResponseDto {
    id;
    code;
    name;
    description;
    barcode;
    sku;
    costPrice;
    sellingPrice;
    wholesalePrice;
    currentStock;
    minStock;
    maxStock;
    unit;
    categoryId;
    preferredSupplierId;
    isActive;
    createdAt;
    updatedAt;
    constructor(product) {
        this.id = product.id;
        this.code = product.code;
        this.name = product.name;
        this.description = product.description;
        this.barcode = product.barcode;
        this.sku = product.sku;
        this.costPrice = Number(product.costPrice);
        this.sellingPrice = Number(product.sellingPrice);
        this.wholesalePrice = product.wholesalePrice ? Number(product.wholesalePrice) : null;
        this.currentStock = product.currentStock;
        this.minStock = product.minStock;
        this.maxStock = product.maxStock;
        this.unit = product.unit;
        this.categoryId = product.categoryId;
        this.preferredSupplierId = product.preferredSupplierId;
        this.isActive = product.isActive;
        this.createdAt = product.createdAt;
        this.updatedAt = product.updatedAt;
    }
    static fromEntity(product) {
        return new ProductResponseDto(product);
    }
    static fromEntities(products) {
        return products.map((p) => new ProductResponseDto(p));
    }
}
exports.ProductResponseDto = ProductResponseDto;
/**
 * Category Response DTO
 */
class CategoryResponseDto {
    id;
    name;
    description;
    parentId;
    createdAt;
    updatedAt;
    children;
    productCount;
    constructor(category) {
        this.id = category.id;
        this.name = category.name;
        this.description = category.description;
        this.parentId = category.parentId;
        this.createdAt = category.createdAt;
        this.updatedAt = category.updatedAt;
    }
    static fromEntity(category) {
        return new CategoryResponseDto(category);
    }
    static fromEntities(categories) {
        return categories.map((c) => new CategoryResponseDto(c));
    }
}
exports.CategoryResponseDto = CategoryResponseDto;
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
    createdById;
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
        this.createdById = movement.createdById;
        this.createdAt = movement.createdAt;
    }
    static fromEntity(movement) {
        return new StockMovementResponseDto(movement);
    }
    static fromEntities(movements) {
        return movements.map((m) => new StockMovementResponseDto(m));
    }
}
exports.StockMovementResponseDto = StockMovementResponseDto;
/**
 * Product Statistics Response DTO
 */
class ProductStatisticsResponseDto {
    totalProducts;
    activeProducts;
    totalValue;
    lowStockCount;
    averageCostPrice;
    averageSellingPrice;
    constructor(stats) {
        this.totalProducts = stats.totalProducts;
        this.activeProducts = stats.activeProducts;
        this.totalValue = Number(stats.totalValue);
        this.lowStockCount = stats.lowStockCount;
        this.averageCostPrice = Number(stats.averageCostPrice);
        this.averageSellingPrice = Number(stats.averageSellingPrice);
    }
    static fromEntity(stats) {
        return new ProductStatisticsResponseDto(stats);
    }
}
exports.ProductStatisticsResponseDto = ProductStatisticsResponseDto;
/**
 * Inventory Summary Response DTO
 */
class InventorySummaryResponseDto {
    totalItems;
    totalValue;
    lowStockProducts;
    overStockProducts;
    averageStockLevel;
    constructor(summary) {
        this.totalItems = summary.totalItems;
        this.totalValue = summary.totalValue;
        this.lowStockProducts = summary.lowStockProducts;
        this.overStockProducts = summary.overStockProducts;
        this.averageStockLevel = summary.averageStockLevel;
    }
    static fromEntity(summary) {
        return new InventorySummaryResponseDto(summary);
    }
}
exports.InventorySummaryResponseDto = InventorySummaryResponseDto;
//# sourceMappingURL=response.dto.js.map