"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const client_1 = require("@prisma/client");
/**
 * User Repository
 * Repository Pattern: Handles all database operations for User entity
 * Dependency Inversion: Depends on abstraction (IUserRepository)
 */
class UserRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findById(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
        });
        return user;
    }
    async findByUsername(username) {
        const user = await this.prisma.user.findUnique({
            where: { username },
        });
        return user;
    }
    async findByEmail(email) {
        const user = await this.prisma.user.findFirst({
            where: { email },
        });
        return user;
    }
    async findByPhone(phone) {
        const user = await this.prisma.user.findFirst({
            where: { phone },
        });
        return user;
    }
    async create(data) {
        const user = await this.prisma.user.create({
            data: {
                username: data.username,
                email: data.email || null,
                phone: data.phone || null,
                passwordHash: data.passwordHash,
                fullName: data.fullName,
                role: data.role,
                status: (data.status || client_1.UserStatus.ACTIVE),
                monthlySalary: data.monthlySalary,
                salaryPayDay: data.salaryPayDay,
                hireDate: data.hireDate,
                createdById: data.createdById,
            },
        });
        return user;
    }
    async update(id, data) {
        const user = await this.prisma.user.update({
            where: { id },
            data: {
                ...(data.username && { username: data.username }),
                ...(data.email !== undefined && { email: data.email || null }),
                ...(data.phone !== undefined && { phone: data.phone || null }),
                ...(data.passwordHash && { passwordHash: data.passwordHash }),
                ...(data.fullName && { fullName: data.fullName }),
                ...(data.role && { role: data.role }),
                ...(data.status && { status: data.status }),
                ...(data.monthlySalary !== undefined && { monthlySalary: data.monthlySalary }),
                ...(data.salaryPayDay !== undefined && { salaryPayDay: data.salaryPayDay }),
                ...(data.hireDate !== undefined && { hireDate: data.hireDate }),
            },
        });
        return user;
    }
    async delete(id) {
        await this.prisma.user.delete({
            where: { id },
        });
    }
    async softDelete(id) {
        await this.prisma.user.update({
            where: { id },
            data: { status: client_1.UserStatus.INACTIVE },
        });
    }
    async findAll(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            ...(options?.role && { role: options.role }),
            ...(options?.status && { status: options.status }),
            ...(options?.search && {
                OR: [
                    { username: { contains: options.search, mode: 'insensitive' } },
                    { fullName: { contains: options.search, mode: 'insensitive' } },
                    { email: { contains: options.search, mode: 'insensitive' } },
                    { phone: { contains: options.search, mode: 'insensitive' } },
                ],
            }),
        };
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);
        return { users: users, total };
    }
    async findByRole(role) {
        const users = await this.prisma.user.findMany({
            where: {
                role,
                status: client_1.UserStatus.ACTIVE,
            },
        });
        return users;
    }
    async findWithPermissions(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            include: { permissions: true },
        });
        return user;
    }
    async updateFcmToken(id, fcmToken, deviceId) {
        await this.prisma.user.update({
            where: { id },
            data: { fcmToken, deviceId },
        });
    }
}
exports.UserRepository = UserRepository;
//# sourceMappingURL=UserRepository.js.map