import { IProduct, ICategory, IProductStatistics } from '../interfaces';
import { IStockMovement, IInventorySummary } from '../interfaces';

/**
 * Product Response DTO
 */
export class ProductResponseDto {
  id: string;
  code: string | null;
  name: string;
  description: string | null;
  barcode: string | null;
  sku: string | null;
  costPrice: number;
  sellingPrice: number;
  wholesalePrice: number | null;
  currentStock: number;
  minStock: number;
  maxStock: number | null;
  unit: string;
  categoryId: string | null;
  preferredSupplierId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(product: IProduct) {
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

  static fromEntity(product: IProduct): ProductResponseDto {
    return new ProductResponseDto(product);
  }

  static fromEntities(products: IProduct[]): ProductResponseDto[] {
    return products.map((p) => new ProductResponseDto(p));
  }
}

/**
 * Category Response DTO
 */
export class CategoryResponseDto {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: CategoryResponseDto[];
  productCount?: number;

  constructor(category: ICategory) {
    this.id = category.id;
    this.name = category.name;
    this.description = category.description;
    this.parentId = category.parentId;
    this.createdAt = category.createdAt;
    this.updatedAt = category.updatedAt;
  }

  static fromEntity(category: ICategory): CategoryResponseDto {
    return new CategoryResponseDto(category);
  }

  static fromEntities(categories: ICategory[]): CategoryResponseDto[] {
    return categories.map((c) => new CategoryResponseDto(c));
  }
}

/**
 * Stock Movement Response DTO
 */
export class StockMovementResponseDto {
  id: string;
  productId: string;
  type: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string | null;
  reference: string | null;
  createdById: string | null;
  createdAt: Date;

  constructor(movement: IStockMovement) {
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

  static fromEntity(movement: IStockMovement): StockMovementResponseDto {
    return new StockMovementResponseDto(movement);
  }

  static fromEntities(movements: IStockMovement[]): StockMovementResponseDto[] {
    return movements.map((m) => new StockMovementResponseDto(m));
  }
}

/**
 * Product Statistics Response DTO
 */
export class ProductStatisticsResponseDto {
  totalProducts: number;
  activeProducts: number;
  totalValue: number;
  lowStockCount: number;
  averageCostPrice: number;
  averageSellingPrice: number;

  constructor(stats: IProductStatistics) {
    this.totalProducts = stats.totalProducts;
    this.activeProducts = stats.activeProducts;
    this.totalValue = Number(stats.totalValue);
    this.lowStockCount = stats.lowStockCount;
    this.averageCostPrice = Number(stats.averageCostPrice);
    this.averageSellingPrice = Number(stats.averageSellingPrice);
  }

  static fromEntity(stats: IProductStatistics): ProductStatisticsResponseDto {
    return new ProductStatisticsResponseDto(stats);
  }
}

/**
 * Inventory Summary Response DTO
 */
export class InventorySummaryResponseDto {
  totalItems: number;
  totalValue: number;
  lowStockProducts: number;
  overStockProducts: number;
  averageStockLevel: number;

  constructor(summary: IInventorySummary) {
    this.totalItems = summary.totalItems;
    this.totalValue = summary.totalValue;
    this.lowStockProducts = summary.lowStockProducts;
    this.overStockProducts = summary.overStockProducts;
    this.averageStockLevel = summary.averageStockLevel;
  }

  static fromEntity(summary: IInventorySummary): InventorySummaryResponseDto {
    return new InventorySummaryResponseDto(summary);
  }
}
