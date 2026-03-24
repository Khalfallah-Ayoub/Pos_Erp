import { ISupplier, ISupplierWithRelations, ISupplierStatistics } from './ISupplier';
/**
 * DTOs for Supplier Service Operations
 */
export interface ICreateSupplierDto {
    name: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    taxNumber?: string | null;
    notes?: string | null;
}
export interface IUpdateSupplierDto {
    name?: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    taxNumber?: string | null;
    notes?: string | null;
    isActive?: boolean;
}
export interface ISupplierQueryDto {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
    sortBy?: 'name' | 'balance' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
}
/**
 * Pagination Info Interface
 */
export interface IPaginationInfo {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}
/**
 * Supplier Service Interface
 * Single Responsibility: Handles business logic for suppliers
 * Dependency Inversion: Depends on ISupplierRepository abstraction
 */
export interface ISupplierService {
    createSupplier(data: ICreateSupplierDto): Promise<ISupplier>;
    updateSupplier(id: string, data: IUpdateSupplierDto): Promise<ISupplier>;
    deleteSupplier(id: string): Promise<void>;
    getSupplierById(id: string): Promise<ISupplier>;
    getSupplierWithRelations(id: string): Promise<ISupplierWithRelations>;
    getAllSuppliers(options?: ISupplierQueryDto): Promise<{
        suppliers: ISupplier[];
        total: number;
        pagination: IPaginationInfo;
    }>;
    activateSupplier(id: string): Promise<void>;
    deactivateSupplier(id: string): Promise<void>;
    restoreSupplier(id: string): Promise<void>;
    getSupplierBalance(id: string): Promise<number>;
    recordPayment(supplierId: string, amount: number): Promise<ISupplier>;
    recordPurchase(supplierId: string, amount: number): Promise<ISupplier>;
    searchSuppliers(query: string): Promise<ISupplier[]>;
    getActiveSuppliers(): Promise<ISupplier[]>;
    getSuppliersWithDebt(): Promise<ISupplier[]>;
    getStatistics(): Promise<ISupplierStatistics>;
}
//# sourceMappingURL=ISupplierService.d.ts.map