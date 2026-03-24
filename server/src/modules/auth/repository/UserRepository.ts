import { PrismaClient, Prisma } from '@prisma/client';
import {
  IUserRepository,
  IUser,
  IUserWithPermissions,
  ICreateUserData,
  IUpdateUserData,
  IUserQueryOptions,
} from '../interfaces';
import { UserRole, UserStatus } from '../../../config/constants';

/**
 * User Repository
 * Repository Pattern: Handles all database operations for User entity
 * Dependency Inversion: Depends on abstraction (IUserRepository)
 */
export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<IUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
    });
    return user as IUser | null;
  }

  async findByUsername(username: string): Promise<IUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { username },
    });
    return user as IUser | null;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const user = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
    return user as IUser | null;
  }

  async findByPhone(phone: string): Promise<IUser | null> {
    const user = await this.prisma.user.findFirst({
      where: { phone, deletedAt: null },
    });
    return user as IUser | null;
  }

  async create(data: ICreateUserData): Promise<IUser> {
    const user = await this.prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        phone: data.phone,
        passwordHash: data.passwordHash,
        fullName: data.fullName,
        role: data.role as Prisma.EnumUserRoleFieldUpdateOperationsInput['set'],
        status: (data.status || UserStatus.ACTIVE) as Prisma.EnumUserStatusFieldUpdateOperationsInput['set'],
        monthlySalary: data.monthlySalary,
        salaryPayDay: data.salaryPayDay,
        hireDate: data.hireDate,
        createdById: data.createdById,
      },
    });
    return user as IUser;
  }

  async update(id: string, data: IUpdateUserData): Promise<IUser> {
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(data.username && { username: data.username }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.passwordHash && { passwordHash: data.passwordHash }),
        ...(data.fullName && { fullName: data.fullName }),
        ...(data.role && { role: data.role as Prisma.EnumUserRoleFieldUpdateOperationsInput['set'] }),
        ...(data.status && { status: data.status as Prisma.EnumUserStatusFieldUpdateOperationsInput['set'] }),
        ...(data.monthlySalary !== undefined && { monthlySalary: data.monthlySalary }),
        ...(data.salaryPayDay !== undefined && { salaryPayDay: data.salaryPayDay }),
        ...(data.hireDate !== undefined && { hireDate: data.hireDate }),
      },
    });
    return user as IUser;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' as Prisma.EnumUserStatusFieldUpdateOperationsInput['set'] },
    });
  }

  async findAll(options?: IUserQueryOptions): Promise<{ users: IUser[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      ...(options?.includeDeleted ? {} : { deletedAt: null }),
      ...(options?.role && { role: options.role as Prisma.EnumUserRoleFieldUpdateOperationsInput['set'] }),
      ...(options?.status && { status: options.status as Prisma.EnumUserStatusFieldUpdateOperationsInput['set'] }),
      ...(options?.search && {
        OR: [
          { username: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { fullName: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { email: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { phone: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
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

    return { users: users as IUser[], total };
  }

  async findByRole(role: UserRole): Promise<IUser[]> {
    const users = await this.prisma.user.findMany({
      where: {
        role: role as Prisma.EnumUserRoleFieldUpdateOperationsInput['set'],
        deletedAt: null,
        status: 'ACTIVE' as Prisma.EnumUserStatusFieldUpdateOperationsInput['set'],
      },
    });
    return users as IUser[];
  }

  async findWithPermissions(id: string): Promise<IUserWithPermissions | null> {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: { permissions: true },
    });
    return user as IUserWithPermissions | null;
  }

  async updateFcmToken(id: string, fcmToken: string, deviceId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { fcmToken, deviceId },
    });
  }
}
