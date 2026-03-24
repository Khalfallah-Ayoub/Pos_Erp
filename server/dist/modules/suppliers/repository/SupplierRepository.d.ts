import { PrismaClient } from '@prisma/client';
import { ISupplierRepository, ISupplier, ISupplierWithRelations, ICreateSupplierData, IUpdateSupplierData, ISupplierQueryOptions, ISupplierStatistics } from '../interfaces';
/**
 * Supplier Repository
 * Repository Pattern: Handles all database operations for Supplier entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements ISupplierRepository interface
 */
export declare class SupplierRepository implements ISupplierRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    findById(id: string): Promise<ISupplier | null>;
    findByIdWithRelations(id: string): Promise<ISupplierWithRelations | null>;
    findByName(name: string): Promise<ISupplier | null>;
    findByPhone(phone: string): Promise<ISupplier | null>;
    findByEmail(email: string): Promise<ISupplier | null>;
    create(data: ICreateSupplierData): Promise<ISupplier>;
    update(id: string, data: IUpdateSupplierData): Promise<ISupplier>;
    delete(id: string): Promise<void>;
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<void>;
    findAll(options?: ISupplierQueryOptions): Promise<{
        suppliers: ISupplier[];
        total: number;
    }>;
    findActive(): Promise<ISupplier[]>;
    findWithDebt(): Promise<ISupplier[]>;
    updateBalance(id: string, amount: number): Promise<ISupplier>;
    incrementBalance(id: string, amount: number): Promise<ISupplier>;
    decrementBalance(id: string, amount: number): Promise<ISupplier>;
    getStatistics(): Promise<ISupplierStatistics>;
    search(query: string): Promise<ISupplier[]>;
}
//# sourceMappingURL=SupplierRepository.d.ts.map