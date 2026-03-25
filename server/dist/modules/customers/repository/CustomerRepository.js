"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
class CustomerRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * Find customer by ID
     */
    async findById(id) {
        const customer = await this.prisma.customer.findUnique({
            where: { id },
        });
        return customer;
    }
    /**
     * Find customer by phone number
     */
    async findByPhone(phone) {
        const customer = await this.prisma.customer.findFirst({
            where: { phone, deletedAt: null },
        });
        return customer;
    }
    /**
     * Find customer by email
     */
    async findByEmail(email) {
        const customer = await this.prisma.customer.findFirst({
            where: { email, deletedAt: null },
        });
        return customer;
    }
    /**
     * Create new customer
     */
    async create(data) {
        const customer = await this.prisma.customer.create({
            data: {
                name: data.name,
                phone: data.phone || null,
                email: data.email || null,
                address: data.address || null,
                latitude: data.latitude ? new library_1.Decimal(data.latitude) : null,
                longitude: data.longitude ? new library_1.Decimal(data.longitude) : null,
                locationNote: data.locationNote || null,
                creditLimit: data.creditLimit ? new library_1.Decimal(data.creditLimit) : null,
                notes: data.notes || null,
                totalPurchases: new library_1.Decimal(0),
                totalDebt: new library_1.Decimal(0),
                isActive: true,
            },
        });
        return customer;
    }
    /**
     * Update customer
     */
    async update(id, data) {
        const customer = await this.prisma.customer.update({
            where: { id },
            data: {
                name: data.name,
                phone: data.phone === undefined ? undefined : data.phone || null,
                email: data.email === undefined ? undefined : data.email || null,
                address: data.address === undefined ? undefined : data.address || null,
                latitude: data.latitude === undefined ? undefined : data.latitude ? new library_1.Decimal(data.latitude) : null,
                longitude: data.longitude === undefined ? undefined : data.longitude ? new library_1.Decimal(data.longitude) : null,
                locationNote: data.locationNote === undefined ? undefined : data.locationNote || null,
                creditLimit: data.creditLimit === undefined ? undefined : data.creditLimit ? new library_1.Decimal(data.creditLimit) : null,
                notes: data.notes === undefined ? undefined : data.notes || null,
            },
        });
        return customer;
    }
    /**
     * Soft delete customer (set deletedAt)
     */
    async softDelete(id) {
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
    async restore(id) {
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
    async findAll(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        // Build where clause with filters
        const where = {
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
        const orderBy = {};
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
            customers: customers,
            total,
        };
    }
    /**
     * Search customers by name/phone
     */
    async search(query, limit = 10) {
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
        return customers;
    }
    /**
     * Find all customers with outstanding debt
     */
    async findWithDebt() {
        const customers = await this.prisma.customer.findMany({
            where: {
                deletedAt: null,
                totalDebt: { gt: 0 },
            },
            orderBy: { totalDebt: 'desc' },
        });
        return customers;
    }
    /**
     * Find customers by active status
     */
    async findByStatus(isActive) {
        const customers = await this.prisma.customer.findMany({
            where: {
                isActive,
                deletedAt: null,
            },
        });
        return customers;
    }
    /**
     * Count total customers
     */
    async count(includeDeleted = false) {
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
    async updateBalance(id, totalDebt) {
        await this.prisma.customer.update({
            where: { id },
            data: {
                totalDebt: new library_1.Decimal(totalDebt),
            },
        });
    }
    /**
     * Get top spending customers
     */
    async getTopCustomers(limit = 10) {
        const customers = await this.prisma.customer.findMany({
            where: { deletedAt: null },
            orderBy: { totalPurchases: 'desc' },
            take: limit,
        });
        return customers;
    }
    /**
     * Get customers with exceeded credit limit
     */
    async getCustomersWithExceededCredit() {
        const customers = await this.prisma.customer.findMany({
            where: {
                deletedAt: null,
                AND: [{ creditLimit: { not: null } }, { totalDebt: { gt: 0 } }],
            },
        });
        // Filter in code: totalDebt > creditLimit
        return customers.filter(c => c.totalDebt > (c.creditLimit || 0));
    }
    /**
     * Update customer total purchases
     */
    async updateTotalPurchases(id, totalPurchases) {
        await this.prisma.customer.update({
            where: { id },
            data: {
                totalPurchases: new library_1.Decimal(totalPurchases),
            },
        });
    }
}
exports.CustomerRepository = CustomerRepository;
//# sourceMappingURL=CustomerRepository.js.map