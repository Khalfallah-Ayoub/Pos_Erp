import {
  ISupplier,
  ISupplierWithRelations,
  ICreateSupplierData,
  IUpdateSupplierData,
  ISupplierQueryOptions,
  ISupplierStatistics,
} from './ISupplier';

/**
 * Supplier Repository Interface
 * Dependency Inversion Principle: High-level modules depend on abstractions
 * Interface Segregation: Repository operations are separate from service logic
 */
export interface ISupplierRepository {
  // Basic CRUD operations
  findById(id: string): Promise<ISupplier | null>;
  findByIdWithRelations(id: string): Promise<ISupplierWithRelations | null>;
  findByName(name: string): Promise<ISupplier | null>;
  findByPhone(phone: string): Promise<ISupplier | null>;
  findByEmail(email: string): Promise<ISupplier | null>;
  create(data: ICreateSupplierData): Promise<ISupplier>;
  update(id: string, data: IUpdateSupplierData): Promise<ISupplier>;
  delete(id: string): Promise<void>;

  // Soft delete operations
  softDelete(id: string): Promise<void>;
  restore(id: string): Promise<void>;

  // Query operations
  findAll(options?: ISupplierQueryOptions): Promise<{ suppliers: ISupplier[]; total: number }>;
  findActive(): Promise<ISupplier[]>;
  findWithDebt(): Promise<ISupplier[]>;
  search(query: string): Promise<ISupplier[]>;

  // Balance operations
  updateBalance(id: string, amount: number): Promise<ISupplier>;
  incrementBalance(id: string, amount: number): Promise<ISupplier>;
  decrementBalance(id: string, amount: number): Promise<ISupplier>;

  // Statistics
  getStatistics(): Promise<ISupplierStatistics>;
}
