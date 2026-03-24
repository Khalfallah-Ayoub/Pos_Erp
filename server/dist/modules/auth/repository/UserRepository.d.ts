import { PrismaClient, UserRole } from '@prisma/client';
import { IUserRepository, IUser, IUserWithPermissions, ICreateUserData, IUpdateUserData, IUserQueryOptions } from '../interfaces';
/**
 * User Repository
 * Repository Pattern: Handles all database operations for User entity
 * Dependency Inversion: Depends on abstraction (IUserRepository)
 */
export declare class UserRepository implements IUserRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    findById(id: string): Promise<IUser | null>;
    findByUsername(username: string): Promise<IUser | null>;
    findByEmail(email: string): Promise<IUser | null>;
    findByPhone(phone: string): Promise<IUser | null>;
    create(data: ICreateUserData): Promise<IUser>;
    update(id: string, data: IUpdateUserData): Promise<IUser>;
    delete(id: string): Promise<void>;
    softDelete(id: string): Promise<void>;
    findAll(options?: IUserQueryOptions): Promise<{
        users: IUser[];
        total: number;
    }>;
    findByRole(role: UserRole): Promise<IUser[]>;
    findWithPermissions(id: string): Promise<IUserWithPermissions | null>;
    updateFcmToken(id: string, fcmToken: string, deviceId: string): Promise<void>;
}
//# sourceMappingURL=UserRepository.d.ts.map