import {
  IUserService,
  IUserRepository,
  IUserPermissionRepository,
  IPasswordService,
  ISafeUser,
  IUserWithPermissions,
  IUserPermission,
  ICreateUserDto,
  IUpdateUserDto,
  IUserQueryDto,
} from '../interfaces';
import { IPermissionData } from '../interfaces/IUserRepository';
import {
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '../../../shared/exceptions';
import { logger, USER_ROLES, USER_STATUS, FEATURE_TYPES, FeatureType } from '../../../config';

/**
 * User Service
 * Single Responsibility: Handles user management operations
 * Dependency Inversion: Depends on abstractions (interfaces)
 */
export class UserService implements IUserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly permissionRepository: IUserPermissionRepository,
    private readonly passwordService: IPasswordService
  ) {}

  async createUser(data: ICreateUserDto, createdById: string): Promise<ISafeUser> {
    // Check if username already exists
    const existingByUsername = await this.userRepository.findByUsername(data.username);
    if (existingByUsername) {
      throw new ConflictException('اسم المستخدم موجود بالفعل');
    }

    // Check if email already exists (if provided)
    if (data.email) {
      const existingByEmail = await this.userRepository.findByEmail(data.email);
      if (existingByEmail) {
        throw new ConflictException('البريد الإلكتروني مستخدم بالفعل');
      }
    }

    // Check if phone already exists (if provided)
    if (data.phone) {
      const existingByPhone = await this.userRepository.findByPhone(data.phone);
      if (existingByPhone) {
        throw new ConflictException('رقم الهاتف مستخدم بالفعل');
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
    if (data.role === USER_ROLES.ADMIN) {
      // Admin gets all permissions
      await this.setAdminPermissions(user.id);
    } else if (data.permissions && data.permissions.length > 0) {
      // Set custom permissions
      await this.permissionRepository.upsertMany(user.id, data.permissions);
    }

    logger.info(`User created: ${user.username} by ${createdById}`);

    return this.toSafeUser(user);
  }

  async updateUser(id: string, data: IUpdateUserDto): Promise<ISafeUser> {
    // Check if user exists
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundException('المستخدم', id);
    }

    // Check username uniqueness if changing
    if (data.username && data.username !== existingUser.username) {
      const existingByUsername = await this.userRepository.findByUsername(data.username);
      if (existingByUsername) {
        throw new ConflictException('اسم المستخدم موجود بالفعل');
      }
    }

    // Check email uniqueness if changing
    if (data.email && data.email !== existingUser.email) {
      const existingByEmail = await this.userRepository.findByEmail(data.email);
      if (existingByEmail) {
        throw new ConflictException('البريد الإلكتروني مستخدم بالفعل');
      }
    }

    // Check phone uniqueness if changing
    if (data.phone && data.phone !== existingUser.phone) {
      const existingByPhone = await this.userRepository.findByPhone(data.phone);
      if (existingByPhone) {
        throw new ConflictException('رقم الهاتف مستخدم بالفعل');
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
    if (data.role === USER_ROLES.ADMIN && existingUser.role !== USER_ROLES.ADMIN) {
      await this.setAdminPermissions(id);
    }

    logger.info(`User updated: ${id}`);

    return this.toSafeUser(updatedUser);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('المستخدم', id);
    }

    // Soft delete
    await this.userRepository.softDelete(id);

    logger.info(`User deleted: ${id}`);
  }

  async getUserById(id: string): Promise<ISafeUser> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('المستخدم', id);
    }
    return this.toSafeUser(user);
  }

  async getUserWithPermissions(id: string): Promise<IUserWithPermissions> {
    const user = await this.userRepository.findWithPermissions(id);
    if (!user) {
      throw new NotFoundException('المستخدم', id);
    }
    return {
      ...this.toSafeUser(user),
      permissions: user.permissions,
    } as IUserWithPermissions;
  }

  async getAllUsers(
    options?: IUserQueryDto
  ): Promise<{ users: ISafeUser[]; total: number }> {
    const { users, total } = await this.userRepository.findAll({
      page: options?.page,
      limit: options?.limit,
      role: options?.role,
      status: options?.status as any,
      search: options?.search,
    });

    return {
      users: users.map((user) => this.toSafeUser(user)),
      total,
    };
  }

  async updatePermissions(
    userId: string,
    permissions: IPermissionData[]
  ): Promise<IUserPermission[]> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('المستخدم', userId);
    }

    // Admin always has all permissions - cannot be changed
    if (user.role === USER_ROLES.ADMIN) {
      throw new ForbiddenException('لا يمكن تعديل صلاحيات المدير - المدير لديه كل الصلاحيات');
    }

    const updatedPermissions = await this.permissionRepository.upsertMany(userId, permissions);

    logger.info(`Permissions updated for user: ${userId}`);

    return updatedPermissions;
  }

  async getUserPermissions(userId: string): Promise<IUserPermission[]> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('المستخدم', userId);
    }

    // Admin has all permissions
    if (user.role === USER_ROLES.ADMIN) {
      return this.getAllPermissions();
    }

    return this.permissionRepository.findByUserId(userId);
  }

  async activateUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('المستخدم', id);
    }

    await this.userRepository.update(id, { status: USER_STATUS.ACTIVE });
    logger.info(`User activated: ${id}`);
  }

  async suspendUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('المستخدم', id);
    }

    // Cannot suspend admin
    if (user.role === USER_ROLES.ADMIN) {
      throw new ForbiddenException('لا يمكن تعليق حساب المدير');
    }

    await this.userRepository.update(id, { status: USER_STATUS.SUSPENDED });
    logger.info(`User suspended: ${id}`);
  }

  /**
   * Set all permissions for admin user
   */
  private async setAdminPermissions(userId: string): Promise<void> {
    const allPermissions: IPermissionData[] = Object.values(FEATURE_TYPES).map(
      (feature) => ({
        feature: feature as FeatureType,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
      })
    );

    await this.permissionRepository.upsertMany(userId, allPermissions);
  }

  /**
   * Get all permissions with full access (for admin)
   */
  private getAllPermissions(): IUserPermission[] {
    return Object.values(FEATURE_TYPES).map((feature) => ({
      id: 'admin-permission',
      userId: 'admin',
      feature: feature as FeatureType,
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }

  private toSafeUser(user: { passwordHash: string; [key: string]: unknown }): ISafeUser {
    const { passwordHash, ...safeUser } = user;
    return safeUser as ISafeUser;
  }
}
