import { ISupplier } from '../interfaces';

/**
 * Supplier Response DTO
 * Transforms supplier entity to API response format
 */
export class SupplierResponseDto {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  taxNumber: string | null;
  notes: string | null;
  balance: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(supplier: ISupplier) {
    this.id = supplier.id;
    this.name = supplier.name;
    this.phone = supplier.phone;
    this.email = supplier.email;
    this.address = supplier.address;
    this.taxNumber = supplier.taxNumber;
    this.notes = supplier.notes;
    this.balance = Number(supplier.balance);
    this.isActive = supplier.isActive;
    this.createdAt = supplier.createdAt;
    this.updatedAt = supplier.updatedAt;
  }

  /**
   * Create DTO from entity
   */
  static fromEntity(supplier: ISupplier): SupplierResponseDto {
    return new SupplierResponseDto(supplier);
  }

  /**
   * Create DTOs from entity array
   */
  static fromEntities(suppliers: ISupplier[]): SupplierResponseDto[] {
    return suppliers.map((s) => new SupplierResponseDto(s));
  }
}

/**
 * Supplier Statistics Response DTO
 */
export interface SupplierStatisticsResponseDto {
  totalSuppliers: number;
  activeSuppliers: number;
  inactiveSuppliers: number;
  totalBalance: number;
  suppliersWithDebt: number;
}
