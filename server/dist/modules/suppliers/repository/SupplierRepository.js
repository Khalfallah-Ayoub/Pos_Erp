"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
/**
 * Supplier Repository
 * Repository Pattern: Handles all database operations for Supplier entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements ISupplierRepository interface
 */
class SupplierRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findById(id) {
        const supplier = await this.prisma.supplier.findUnique({
            where: { id },
        });
        return supplier;
    }
    async findByIdWithRelations(id) {
        const supplier = await this.prisma.supplier.findUnique({
            where: { id },
            include: {
                purchaseOrders: {
                    take: 10,
                },
                _count: {
                    select: {
                        payments: true,
                        purchaseOrders: true,
                    },
                },
            },
        });
        if (!supplier)
            return null;
        return {
            ...supplier,
            paymentsCount: supplier._count.payments,
        };
    }
    async findByName(name) {
        const supplier = await this.prisma.supplier.findFirst({
            where: {
                name: {
                    equals: name,
                    mode: 'insensitive',
                },
                deletedAt: null,
            },
        });
        return supplier;
    }
    async findByPhone(phone) {
        const supplier = await this.prisma.supplier.findFirst({
            where: {
                phone,
                deletedAt: null,
            },
        });
        return supplier;
    }
    async findByEmail(email) {
        const supplier = await this.prisma.supplier.findFirst({
            where: {
                email: {
                    equals: email,
                    mode: 'insensitive',
                },
                deletedAt: null,
            },
        });
        return supplier;
    }
    async create(data) {
        const supplier = await this.prisma.supplier.create({
            data: {
                name: data.name,
                phone: data.phone || null,
                email: data.email || null,
                address: data.address || null,
                taxNumber: data.taxNumber || null,
                notes: data.notes || null,
                balance: data.balance || 0,
            },
        });
        return supplier;
    }
    async update(id, data) {
        const supplier = await this.prisma.supplier.update({
            where: { id },
            data: {
                ...(data.name !== undefined && { name: data.name }),
                ...(data.phone !== undefined && { phone: data.phone }),
                ...(data.email !== undefined && { email: data.email }),
                ...(data.address !== undefined && { address: data.address }),
                ...(data.taxNumber !== undefined && { taxNumber: data.taxNumber }),
                ...(data.notes !== undefined && { notes: data.notes }),
                ...(data.balance !== undefined && { balance: data.balance }),
                ...(data.isActive !== undefined && { isActive: data.isActive }),
            },
        });
        return supplier;
    }
    async delete(id) {
        await this.prisma.supplier.delete({
            where: { id },
        });
    }
    async softDelete(id) {
        await this.prisma.supplier.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                isActive: false,
            },
        });
    }
    async restore(id) {
        await this.prisma.supplier.update({
            where: { id },
            data: {
                deletedAt: null,
                isActive: true,
            },
        });
    }
    async findAll(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            deletedAt: null,
            ...(options?.isActive !== undefined && { isActive: options.isActive }),
            ...(options?.search && {
                OR: [
                    { name: { contains: options.search, mode: 'insensitive' } },
                    { phone: { contains: options.search, mode: 'insensitive' } },
                    { email: { contains: options.search, mode: 'insensitive' } },
                    { address: { contains: options.search, mode: 'insensitive' } },
                ],
            }),
        };
        const orderBy = {
            [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        };
        const [suppliers, total] = await Promise.all([
            this.prisma.supplier.findMany({
                where,
                skip,
                take: limit,
                orderBy,
            }),
            this.prisma.supplier.count({ where }),
        ]);
        return { suppliers: suppliers, total };
    }
    async findActive() {
        const suppliers = await this.prisma.supplier.findMany({
            where: {
                isActive: true,
                deletedAt: null,
            },
            orderBy: { name: 'asc' },
        });
        return suppliers;
    }
    async findWithDebt() {
        const suppliers = await this.prisma.supplier.findMany({
            where: {
                balance: { gt: 0 },
                deletedAt: null,
            },
            orderBy: { balance: 'desc' },
        });
        return suppliers;
    }
    async updateBalance(id, amount) {
        const supplier = await this.prisma.supplier.update({
            where: { id },
            data: { balance: amount },
        });
        return supplier;
    }
    async incrementBalance(id, amount) {
        const supplier = await this.prisma.supplier.update({
            where: { id },
            data: {
                balance: { increment: amount },
            },
        });
        return supplier;
    }
    async decrementBalance(id, amount) {
        const supplier = await this.prisma.supplier.update({
            where: { id },
            data: {
                balance: { decrement: amount },
            },
        });
        return supplier;
    }
    async getStatistics() {
        const [total, active, withDebt, balanceSum] = await Promise.all([
            this.prisma.supplier.count({ where: { deletedAt: null } }),
            this.prisma.supplier.count({ where: { isActive: true, deletedAt: null } }),
            this.prisma.supplier.count({ where: { balance: { gt: 0 }, deletedAt: null } }),
            this.prisma.supplier.aggregate({
                where: { deletedAt: null },
                _sum: { balance: true },
            }),
        ]);
        return {
            totalSuppliers: total,
            activeSuppliers: active,
            inactiveSuppliers: total - active,
            totalBalance: balanceSum._sum.balance || new library_1.Decimal(0),
            suppliersWithDebt: withDebt,
        };
    }
    async search(query) {
        const suppliers = await this.prisma.supplier.findMany({
            where: {
                deletedAt: null,
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { phone: { contains: query, mode: 'insensitive' } },
                    { email: { contains: query, mode: 'insensitive' } },
                    { taxNumber: { contains: query, mode: 'insensitive' } },
                ],
            },
            orderBy: { name: 'asc' },
            take: 20,
        });
        return suppliers;
    }
}
exports.SupplierRepository = SupplierRepository;
//# sourceMappingURL=SupplierRepository.js.map