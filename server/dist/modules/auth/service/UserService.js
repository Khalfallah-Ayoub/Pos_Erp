"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
/**
 * User Service
 * Single Responsibility: Handles user management operations
 * Dependency Inversion: Depends on abstractions (interfaces)
 */
class UserService {
    userRepository;
    permissionRepository;
    passwordService;
    constructor(userRepository, permissionRepository, passwordService) {
        this.userRepository = userRepository;
        this.permissionRepository = permissionRepository;
        this.passwordService = passwordService;
    }
    async createUser(data, createdById) {
        // Check if username already exists
        const existingByUsername = await this.userRepository.findByUsername(data.username);
        if (existingByUsername) {
            throw new exceptions_1.ConflictException('اسم المستخدم موجود بالفعل');
        }
        // Check if email already exists (if provided)
        if (data.email) {
            const existingByEmail = await this.userRepository.findByEmail(data.email);
            if (existingByEmail) {
                throw new exceptions_1.ConflictException('البريد الإلكتروني مستخدم بالفعل');
            }
        }
        // Check if phone already exists (if provided)
        if (data.phone) {
            const existingByPhone = await this.userRepository.findByPhone(data.phone);
            if (existingByPhone) {
                throw new exceptions_1.ConflictException('رقم الهاتف مستخدم بالفعل');
            }
        }
        // Hash password
        const passwordHash = await this.passwordService.hash(data.password);
        // Create user
        const user = await this.userRepository.create({
            username: data.username,
            email: data.email || null,
            phone: data.phone || null,
            passwordHash,
            fullName: data.fullName,
            role: data.role,
            monthlySalary: data.monthlySalary || null,
            salaryPayDay: data.salaryPayDay || null,
            hireDate: data.hireDate || null,
            createdById,
        });
        // Set permissions based on role
        if (data.role === config_1.USER_ROLES.ADMIN) {
            // Admin gets all permissions
            await this.setAdminPermissions(user.id);
        }
        else if (data.permissions && data.permissions.length > 0) {
            // Set custom permissions
            await this.permissionRepository.upsertMany(user.id, data.permissions);
        }
        config_1.logger.info(`User created: ${user.username} by ${createdById}`);
        return this.toSafeUser(user);
    }
    async updateUser(id, data) {
        // Check if user exists
        const existingUser = await this.userRepository.findById(id);
        if (!existingUser) {
            throw new exceptions_1.NotFoundException('المستخدم', id);
        }
        // Check username uniqueness if changing
        if (data.username && data.username !== existingUser.username) {
            const existingByUsername = await this.userRepository.findByUsername(data.username);
            if (existingByUsername) {
                throw new exceptions_1.ConflictException('اسم المستخدم موجود بالفعل');
            }
        }
        // Check email uniqueness if changing
        if (data.email && data.email !== existingUser.email) {
            const existingByEmail = await this.userRepository.findByEmail(data.email);
            if (existingByEmail) {
                throw new exceptions_1.ConflictException('البريد الإلكتروني مستخدم بالفعل');
            }
        }
        // Check phone uniqueness if changing
        if (data.phone && data.phone !== existingUser.phone) {
            const existingByPhone = await this.userRepository.findByPhone(data.phone);
            if (existingByPhone) {
                throw new exceptions_1.ConflictException('رقم الهاتف مستخدم بالفعل');
            }
        }
        // Update user
        const updatedUser = await this.userRepository.update(id, {
            username: data.username,
            email: data.email,
            phone: data.phone,
            fullName: data.fullName,
            role: data.role,
            monthlySalary: data.monthlySalary,
            salaryPayDay: data.salaryPayDay,
            hireDate: data.hireDate,
        });
        // If role changed to ADMIN, set all permissions
        if (data.role === config_1.USER_ROLES.ADMIN && existingUser.role !== config_1.USER_ROLES.ADMIN) {
            await this.setAdminPermissions(id);
        }
        config_1.logger.info(`User updated: ${id}`);
        return this.toSafeUser(updatedUser);
    }
    async deleteUser(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new exceptions_1.NotFoundException('المستخدم', id);
        }
        // Soft delete
        await this.userRepository.softDelete(id);
        config_1.logger.info(`User deleted: ${id}`);
    }
    async getUserById(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new exceptions_1.NotFoundException('المستخدم', id);
        }
        return this.toSafeUser(user);
    }
    async getUserWithPermissions(id) {
        const user = await this.userRepository.findWithPermissions(id);
        if (!user) {
            throw new exceptions_1.NotFoundException('المستخدم', id);
        }
        return {
            ...this.toSafeUser(user),
            permissions: user.permissions,
        };
    }
    async getAllUsers(options) {
        const { users, total } = await this.userRepository.findAll({
            page: options?.page,
            limit: options?.limit,
            role: options?.role,
            status: options?.status,
            search: options?.search,
        });
        return {
            users: users.map((user) => this.toSafeUser(user)),
            total,
        };
    }
    async updatePermissions(userId, permissions) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new exceptions_1.NotFoundException('المستخدم', userId);
        }
        // Admin always has all permissions - cannot be changed
        if (user.role === config_1.USER_ROLES.ADMIN) {
            throw new exceptions_1.ForbiddenException('لا يمكن تعديل صلاحيات المدير - المدير لديه كل الصلاحيات');
        }
        const updatedPermissions = await this.permissionRepository.upsertMany(userId, permissions);
        config_1.logger.info(`Permissions updated for user: ${userId}`);
        return updatedPermissions;
    }
    async getUserPermissions(userId) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new exceptions_1.NotFoundException('المستخدم', userId);
        }
        // Admin has all permissions
        if (user.role === config_1.USER_ROLES.ADMIN) {
            return this.getAllPermissions();
        }
        return this.permissionRepository.findByUserId(userId);
    }
    async activateUser(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new exceptions_1.NotFoundException('المستخدم', id);
        }
        await this.userRepository.update(id, { status: config_1.USER_STATUS.ACTIVE });
        config_1.logger.info(`User activated: ${id}`);
    }
    async suspendUser(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new exceptions_1.NotFoundException('المستخدم', id);
        }
        // Cannot suspend admin
        if (user.role === config_1.USER_ROLES.ADMIN) {
            throw new exceptions_1.ForbiddenException('لا يمكن تعليق حساب المدير');
        }
        await this.userRepository.update(id, { status: config_1.USER_STATUS.SUSPENDED });
        config_1.logger.info(`User suspended: ${id}`);
    }
    /**
     * Set all permissions for admin user
     */
    async setAdminPermissions(userId) {
        const allPermissions = Object.values(config_1.FEATURE_TYPES).map((feature) => ({
            feature: feature,
            canView: true,
            canCreate: true,
            canEdit: true,
            canDelete: true,
        }));
        await this.permissionRepository.upsertMany(userId, allPermissions);
    }
    /**
     * Get all permissions with full access (for admin)
     */
    getAllPermissions() {
        return Object.values(config_1.FEATURE_TYPES).map((feature) => ({
            id: 'admin-permission',
            userId: 'admin',
            feature: feature,
            canView: true,
            canCreate: true,
            canEdit: true,
            canDelete: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        }));
    }
    toSafeUser(user) {
        const { passwordHash, ...safeUser } = user;
        return safeUser;
    }
}
exports.UserService = UserService;
//# sourceMappingURL=UserService.js.map