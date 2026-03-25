import { Decimal } from '@prisma/client/runtime/library';
import { IStockBalance, IStockMovement, IStockAlert, AlertLevel } from '../interfaces';

/**
 * Stock Balance Response DTO
 */
export class StockBalanceResponseDto {
  id: string;
  productId: string;
  productName: string;
  code: string | null;
  costPrice: number;
  sellingPrice: number;
  unit: string;
  currentStock: number;
  minStock: number;
  maxStock?: number | null;
  alertLevel: AlertLevel;
  daysToStockout?: number;
  value: number;

  constructor(balance: IStockBalance) {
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

  static fromEntity(balance: IStockBalance): StockBalanceResponseDto {
    return new StockBalanceResponseDto(balance);
  }

  static fromEntities(balances: IStockBalance[]): StockBalanceResponseDto[] {
    return balances.map(b => new StockBalanceResponseDto(b));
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
  reason?: string | null;
  reference?: string | null;
  createdBy?: string | null;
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
    this.createdBy = movement.createdById;
    this.createdAt = movement.createdAt;
  }

  static fromEntity(movement: IStockMovement): StockMovementResponseDto {
    return new StockMovementResponseDto(movement);
  }

  static fromEntities(movements: IStockMovement[]): StockMovementResponseDto[] {
    return movements.map(m => new StockMovementResponseDto(m));
  }
}

/**
 * Stock Alert Response DTO
 */
export class StockAlertResponseDto {
  productId: string;
  productName: string;
  currentStock: number;
  minStock: number;
  maxStock?: number | null;
  level: AlertLevel;
  message: string;
  daysToStockout?: number;
  suggestedAction?: string;

  constructor(alert: IStockAlert) {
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

  static fromEntity(alert: IStockAlert): StockAlertResponseDto {
    return new StockAlertResponseDto(alert);
  }

  static fromEntities(alerts: IStockAlert[]): StockAlertResponseDto[] {
    return alerts.map(a => new StockAlertResponseDto(a));
  }
}
