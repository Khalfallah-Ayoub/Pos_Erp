import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { ICustomer, ICreateCustomerData, IUpdateCustomerData, ICustomerRepository, ICustomerQueryOptions } from '../interfaces';

export class CustomerRepository implements ICustomerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Find customer by ID
   */
  async findById(id: string): Promise<ICustomer | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
    });
    return customer as ICustomer | null;
  }

  /**
   * Find customer by phone number
   */
  async findByPhone(phone: string): Promise<ICustomer | null> {
    const customer = await this.prisma.customer.findFirst({
      where: { phone, deletedAt: null },
    });
    return customer as ICustomer | null;
  }

  /**
   * Find customer by email
   */
  async findByEmail(email: string): Promise<ICustomer | null> {
    const customer = await this.prisma.customer.findFirst({
      where: { email, deletedAt: null },
    });
    return customer as ICustomer | null;
  }

  /**
   * Create new customer
   */
  async create(data: ICreateCustomerData): Promise<ICustomer> {
    const customer = await this.prisma.customer.create({
      data: {
        name: data.name,
        phone: data.phone || null,
        email: data.email || null,
        address: data.address || null,
        latitude: data.latitude ? new Decimal(data.latitude) : null,
        longitude: data.longitude ? new Decimal(data.longitude) : null,
        locationNote: data.locationNote || null,
        creditLimit: data.creditLimit ? new Decimal(data.creditLimit) : null,
        notes: data.notes || null,
        totalPurchases: new Decimal(0),
        totalDebt: new Decimal(0),
        isActive: true,
      },
    });

    return customer as ICustomer;
  }

  /**
   * Update customer
   */
  async update(id: string, data: IUpdateCustomerData): Promise<ICustomer> {
    const customer = await this.prisma.customer.update({
      where: { id },
      data: {
        name: data.name,
        phone: data.phone === undefined ? undefined : data.phone || null,
        email: data.email === undefined ? undefined : data.email || null,
        address: data.address === undefined ? undefined : data.address || null,
        latitude: data.latitude === undefined ? undefined : data.latitude ? new Decimal(data.latitude) : null,
        longitude: data.longitude === undefined ? undefined : data.longitude ? new Decimal(data.longitude) : null,
        locationNote: data.locationNote === undefined ? undefined : data.locationNote || null,
        creditLimit:
          data.creditLimit === undefined ? undefined : data.creditLimit ? new Decimal(data.creditLimit) : null,
        notes: data.notes === undefined ? undefined : data.notes || null,
      },
    });

    return customer as ICustomer;
  }

  /**
   * Soft delete customer (set deletedAt)
   */
  async softDelete(id: string): Promise<void> {
    await this.prisma.customer.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  /**
   * Restore deleted customer
   */
  async restore(id: string): Promise<void> {
    await this.prisma.customer.update({
      where: { id },
      data: {
        deletedAt: null,
        isActive: true,
      },
    });
  }

  /**
   * Find all customers with pagination, sorting, filtering
   */
  async findAll(options?: ICustomerQueryOptions): Promise<{ customers: ICustomer[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    // Build where clause with filters
    const where: any = {
      deletedAt: options?.includeDeleted ? undefined : null,
    };

    // Search filter
    if (options?.search) {
      where.OR = [
        { name: { contains: options.search, mode: 'insensitive' } },
        { phone: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    // With debt filter
    if (options?.withDebt) {
      // totalDebt > 0
      where.totalDebt = { gt: 0 };
    }

    // Credit exceeded filter
    if (options?.creditExceeded) {
      // This needs custom SQL or manual filtering
      // Temporary: we'll fetch and filter in code if needed
    }

    // Build order by
    const orderBy: any = {};
    const sortBy = options?.sortBy || 'createdAt';
    const sortOrder = options?.sortOrder || 'desc';
    orderBy[sortBy] = sortOrder;

    // Execute queries in parallel
    const [customers, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.customer.count({ where }),
    ]);

    return {
      customers: customers as ICustomer[],
      total,
    };
  }

  /**
   * Search customers by name/phone
   */
  async search(query: string, limit: number = 10): Promise<ICustomer[]> {
    const customers = await this.prisma.customer.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: limit,
      orderBy: { name: 'asc' },
    });

    return customers as ICustomer[];
  }

  /**
   * Find all customers with outstanding debt
   */
  async findWithDebt(): Promise<ICustomer[]> {
    const customers = await this.prisma.customer.findMany({
      where: {
        deletedAt: null,
        totalDebt: { gt: 0 },
      },
      orderBy: { totalDebt: 'desc' },
    });

    return customers as ICustomer[];
  }

  /**
   * Find customers by active status
   */
  async findByStatus(isActive: boolean): Promise<ICustomer[]> {
    const customers = await this.prisma.customer.findMany({
      where: {
        isActive,
        deletedAt: null,
      },
    });

    return customers as ICustomer[];
  }

  /**
   * Count total customers
   */
  async count(includeDeleted: boolean = false): Promise<number> {
    return this.prisma.customer.count({
      where: {
        deletedAt: includeDeleted ? undefined : null,
      },
    });
  }

  /**
   * Update customer balance (totalDebt)
   * Called by Debt service after payment recording
   */
  async updateBalance(id: string, totalDebt: number): Promise<void> {
    await this.prisma.customer.update({
      where: { id },
      data: {
        totalDebt: new Decimal(totalDebt),
      },
    });
  }

  /**
   * Get top spending customers
   */
  async getTopCustomers(limit: number = 10): Promise<ICustomer[]> {
    const customers = await this.prisma.customer.findMany({
      where: { deletedAt: null },
      orderBy: { totalPurchases: 'desc' },
      take: limit,
    });

    return customers as ICustomer[];
  }

  /**
   * Get customers with exceeded credit limit
   */
  async getCustomersWithExceededCredit(): Promise<ICustomer[]> {
    const customers = await this.prisma.customer.findMany({
      where: {
        deletedAt: null,
        AND: [{ creditLimit: { not: null } }, { totalDebt: { gt: 0 } }],
      },
    });

    // Filter in code: totalDebt > creditLimit
    return customers.filter(c => c.totalDebt > (c.creditLimit || 0)) as ICustomer[];
  }

  /**
   * Update customer total purchases
   */
  async updateTotalPurchases(id: string, totalPurchases: number): Promise<void> {
    await this.prisma.customer.update({
      where: { id },
      data: {
        totalPurchases: new Decimal(totalPurchases),
      },
    });
  }
}
