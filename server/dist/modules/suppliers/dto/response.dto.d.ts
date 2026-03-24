import { ISupplier } from '../interfaces';
/**
 * Supplier Response DTO
 * Transforms supplier entity to API response format
 */
export declare class SupplierResponseDto {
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
    constructor(supplier: ISupplier);
    /**
     * Create DTO from entity
     */
    static fromEntity(supplier: ISupplier): SupplierResponseDto;
    /**
     * Create DTOs from entity array
     */
    static fromEntities(suppliers: ISupplier[]): SupplierResponseDto[];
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
//# sourceMappingURL=response.dto.d.ts.map