import { IUser, IUserWithPermissions, IUserPermission } from './IUser';
import { UserRole, UserStatus, FeatureType } from '../../../config/constants';
/**
 * User Repository Interface
 * Interface Segregation: Specific methods for user operations
 */
export interface IUserRepository {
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
/**
 * User Permission Repository Interface
 */
export interface IUserPermissionRepository {
    findByUserId(userId: string): Promise<IUserPermission[]>;
    findByUserAndFeature(userId: string, feature: FeatureType): Promise<IUserPermission | null>;
    upsert(userId: string, permission: IPermissionData): Promise<IUserPermission>;
    upsertMany(userId: string, permissions: IPermissionData[]): Promise<IUserPermission[]>;
    deleteByUserId(userId: string): Promise<void>;
    deleteByUserAndFeature(userId: string, feature: FeatureType): Promise<void>;
}
/**
 * Create User Data
 */
export interface ICreateUserData {
    username: string;
    email?: string | null;
    phone?: string | null;
    passwordHash: string;
    fullName: string;
    role: UserRole;
    status?: UserStatus;
    monthlySalary?: number | null;
    salaryPayDay?: number | null;
    hireDate?: Date | null;
    createdById?: string | null;
}
/**
 * Update User Data
 */
export interface IUpdateUserData {
    username?: string;
    email?: string | null;
    phone?: string | null;
    passwordHash?: string;
    fullName?: string;
    role?: UserRole;
    status?: UserStatus;
    monthlySalary?: number | null;
    salaryPayDay?: number | null;
    hireDate?: Date | null;
}
/**
 * User Query Options
 */
export interface IUserQueryOptions {
    page?: number;
    limit?: number;
    role?: UserRole;
    status?: UserStatus;
    search?: string;
    includeDeleted?: boolean;
}
/**
 * Permission Data
 */
export interface IPermissionData {
    feature: FeatureType;
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
}
//# sourceMappingURL=IUserRepository.d.ts.map