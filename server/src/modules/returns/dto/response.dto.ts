import { Decimal } from '@prisma/client/runtime/library';
import { ISaleReturn, ISaleReturnItem } from '../interfaces';

export class ReturnResponseDto {
  id: string;
  returnNumber: string;
  saleId: string;
  customerId?: string | null;
  processedById?: string | null;
  reason?: string | null;
  status: string;
  subtotal: number;
  discountAmount: number;
  totalRefund: number;
  refundMethod?: string | null;
  restockToInventory: boolean;
  notes?: string | null;
  itemCount: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<ISaleReturn> & { items?: ISaleReturnItem[] }) {
    this.id = data.id!;
    this.returnNumber = data.returnNumber!;
    this.saleId = data.saleId!;
    this.customerId = data.customerId;
    this.processedById = data.processedById;
    this.reason = data.reason;
    this.status = data.status!;
    this.subtotal = this.decimalToNumber(data.subtotal);
    this.discountAmount = this.decimalToNumber(data.discountAmount);
    this.totalRefund = this.decimalToNumber(data.totalRefund);
    this.refundMethod = data.refundMethod;
    this.restockToInventory = data.restockToInventory ?? true;
    this.notes = data.notes;
    this.itemCount = data.items?.length ?? 0;
    this.createdAt = data.createdAt!;
    this.updatedAt = data.updatedAt!;
  }

  private decimalToNumber(value?: Decimal | null): number {
    if (!value) return 0;
    if (typeof value === 'number') return value;
    return parseFloat(value.toString());
  }

  static fromEntity(data: ISaleReturn & { items?: ISaleReturnItem[] }): ReturnResponseDto {
    return new ReturnResponseDto(data);
  }

  static fromEntities(items: (ISaleReturn & { items?: ISaleReturnItem[] })[]): ReturnResponseDto[] {
    return items.map(item => new ReturnResponseDto(item));
  }
}

export class ReturnItemResponseDto {
  id: string;
  saleReturnId: string;
  saleItemId?: string | null;
  productId: string;
  quantity: number;
  restockedQuantity: number;
  unitRefund: number;
  unitCostAtReturn: number;
  totalRefund: number;

  constructor(data: ISaleReturnItem) {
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

  private decimalToNumber(value: Decimal): number {
    if (typeof value === 'number') return value;
    return parseFloat(value.toString());
  }

  static fromEntity(data: ISaleReturnItem): ReturnItemResponseDto {
    return new ReturnItemResponseDto(data);
  }

  static fromEntities(items: ISaleReturnItem[]): ReturnItemResponseDto[] {
    return items.map(item => new ReturnItemResponseDto(item));
  }
}
