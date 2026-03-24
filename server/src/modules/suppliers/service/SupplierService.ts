import {
  ISupplierService,
  ISupplierRepository,
  ISupplier,
  ISupplierWithRelations,
  ISupplierStatistics,
  ICreateSupplierDto,
  IUpdateSupplierDto,
  ISupplierQueryDto,
  IPaginationInfo,
} from '../interfaces';

/**
 * Custom Error Classes for Supplier Operations
 */
export class SupplierNotFoundError extends Error {
  constructor(id: string) {
    super(`Supplier with id ${id} not found`);
    this.name = 'SupplierNotFoundError';
  }
}

export class DuplicateSupplierError extends Error {
  constructor(field: string, value: string) {
    super(`Supplier with ${field} "${value}" already exists`);
    this.name = 'DuplicateSupplierError';
  }
}

export class InvalidBalanceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidBalanceError';
  }
}

/**
 * Supplier Service Implementation
 *
 * Design Patterns Applied:
 * - Repository Pattern: Data access abstraction via ISupplierRepository
 * - Service Layer Pattern: Business logic encapsulation
 *
 * SOLID Principles Applied:
 * - Single Responsibility: Only handles supplier business logic
 * - Open/Closed: Extensible via interface, closed for modification
 * - Dependency Inversion: Depends on ISupplierRepository abstraction
 */
export class SupplierService implements ISupplierService {
  constructor(private readonly supplierRepository: ISupplierRepository) {}

  /**
   * Create a new supplier
   * Validates uniqueness of name, phone, and email
   */
  async createSupplier(data: ICreateSupplierDto): Promise<ISupplier> {
    // Check for duplicate name
    const existingByName = await this.supplierRepository.findByName(data.name);
    if (existingByName) {
      throw new DuplicateSupplierError('name', data.name);
    }

    // Check for duplicate phone if provided
    if (data.phone) {
      const existingByPhone = await this.supplierRepository.findByPhone(data.phone);
      if (existingByPhone) {
        throw new DuplicateSupplierError('phone', data.phone);
      }
    }

    // Check for duplicate email if provided
    if (data.email) {
      const existingByEmail = await this.supplierRepository.findByEmail(data.email);
      if (existingByEmail) {
        throw new DuplicateSupplierError('email', data.email);
      }
    }

    return this.supplierRepository.create({
      name: data.name,
      phone: data.phone,
      email: data.email,
      address: data.address,
      taxNumber: data.taxNumber,
      notes: data.notes,
      balance: 0,
    });
  }

  /**
   * Update an existing supplier
   */
  async updateSupplier(id: string, data: IUpdateSupplierDto): Promise<ISupplier> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new SupplierNotFoundError(id);
    }

    // Check for duplicate name if updating name
    if (data.name && data.name !== supplier.name) {
      const existingByName = await this.supplierRepository.findByName(data.name);
      if (existingByName && existingByName.id !== id) {
        throw new DuplicateSupplierError('name', data.name);
      }
    }

    // Check for duplicate phone if updating phone
    if (data.phone && data.phone !== supplier.phone) {
      const existingByPhone = await this.supplierRepository.findByPhone(data.phone);
      if (existingByPhone && existingByPhone.id !== id) {
        throw new DuplicateSupplierError('phone', data.phone);
      }
    }

    // Check for duplicate email if updating email
    if (data.email && data.email !== supplier.email) {
      const existingByEmail = await this.supplierRepository.findByEmail(data.email);
      if (existingByEmail && existingByEmail.id !== id) {
        throw new DuplicateSupplierError('email', data.email);
      }
    }

    return this.supplierRepository.update(id, data);
  }

  /**
   * Soft delete a supplier
   */
  async deleteSupplier(id: string): Promise<void> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new SupplierNotFoundError(id);
    }

    await this.supplierRepository.softDelete(id);
  }

  /**
   * Get supplier by ID
   */
  async getSupplierById(id: string): Promise<ISupplier> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new SupplierNotFoundError(id);
    }
    return supplier;
  }

  /**
   * Get supplier with relations (purchase orders, payments count)
   */
  async getSupplierWithRelations(id: string): Promise<ISupplierWithRelations> {
    const supplier = await this.supplierRepository.findByIdWithRelations(id);
    if (!supplier) {
      throw new SupplierNotFoundError(id);
    }
    return supplier;
  }

  /**
   * Get all suppliers with pagination
   */
  async getAllSuppliers(options?: ISupplierQueryDto): Promise<{
    suppliers: ISupplier[];
    total: number;
    pagination: IPaginationInfo;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;

    const { suppliers, total } = await this.supplierRepository.findAll({
      page,
      limit,
      search: options?.search,
      isActive: options?.isActive,
      sortBy: options?.sortBy,
      sortOrder: options?.sortOrder,
    });

    return {
      suppliers,
      total,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Activate a supplier
   */
  async activateSupplier(id: string): Promise<void> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new SupplierNotFoundError(id);
    }

    await this.supplierRepository.update(id, { isActive: true });
  }

  /**
   * Deactivate a supplier
   */
  async deactivateSupplier(id: string): Promise<void> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new SupplierNotFoundError(id);
    }

    await this.supplierRepository.update(id, { isActive: false });
  }

  /**
   * Restore a soft-deleted supplier
   */
  async restoreSupplier(id: string): Promise<void> {
    await this.supplierRepository.restore(id);
  }

  /**
   * Get supplier balance
   */
  async getSupplierBalance(id: string): Promise<number> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new SupplierNotFoundError(id);
    }

    return Number(supplier.balance);
  }

  /**
   * Record a payment to supplier (decreases balance/debt)
   */
  async recordPayment(supplierId: string, amount: number): Promise<ISupplier> {
    if (amount <= 0) {
      throw new InvalidBalanceError('Payment amount must be positive');
    }

    const supplier = await this.supplierRepository.findById(supplierId);
    if (!supplier) {
      throw new SupplierNotFoundError(supplierId);
    }

    return this.supplierRepository.decrementBalance(supplierId, amount);
  }

  /**
   * Record a purchase from supplier (increases balance/debt)
   */
  async recordPurchase(supplierId: string, amount: number): Promise<ISupplier> {
    if (amount <= 0) {
      throw new InvalidBalanceError('Purchase amount must be positive');
    }

    const supplier = await this.supplierRepository.findById(supplierId);
    if (!supplier) {
      throw new SupplierNotFoundError(supplierId);
    }

    return this.supplierRepository.incrementBalance(supplierId, amount);
  }

  /**
   * Search suppliers by name, phone, email, or tax number
   */
  async searchSuppliers(query: string): Promise<ISupplier[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return this.supplierRepository.search(query.trim());
  }

  /**
   * Get all active suppliers
   */
  async getActiveSuppliers(): Promise<ISupplier[]> {
    return this.supplierRepository.findActive();
  }

  /**
   * Get all suppliers with outstanding debt
   */
  async getSuppliersWithDebt(): Promise<ISupplier[]> {
    return this.supplierRepository.findWithDebt();
  }

  /**
   * Get supplier statistics
   */
  async getStatistics(): Promise<ISupplierStatistics> {
    return this.supplierRepository.getStatistics();
  }
}
