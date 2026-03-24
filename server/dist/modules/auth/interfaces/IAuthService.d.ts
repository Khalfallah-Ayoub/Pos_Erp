import { ISafeUser, IUserWithPermissions, ITokenPair, ILoginResult, IUserPermission } from './IUser';
import { IPermissionData } from './IUserRepository';
import { UserRole } from '../../../config/constants';
/**
 * Auth Service Interface
 * Single Responsibility: Authentication operations
 */
export interface IAuthService {
    login(username: string, password: string): Promise<ILoginResult>;
    logout(userId: string): Promise<void>;
    refreshTokens(refreshToken: string): Promise<ITokenPair>;
    validateAccessToken(token: string): Promise<IAuthPayload>;
    changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void>;
}
/**
 * User Service Interface
 * Single Responsibility: User management operations
 */
export interface IUserService {
    createUser(data: ICreateUserDto, createdById: string): Promise<ISafeUser>;
    updateUser(id: string, data: IUpdateUserDto): Promise<ISafeUser>;
    deleteUser(id: string): Promise<void>;
    getUserById(id: string): Promise<ISafeUser>;
    getUserWithPermissions(id: string): Promise<IUserWithPermissions>;
    getAllUsers(options?: IUserQueryDto): Promise<{
        users: ISafeUser[];
        total: number;
    }>;
    updatePermissions(userId: string, permissions: IPermissionData[]): Promise<IUserPermission[]>;
    getUserPermissions(userId: string): Promise<IUserPermission[]>;
    activateUser(id: string): Promise<void>;
    suspendUser(id: string): Promise<void>;
}
/**
 * Token Service Interface
 * Single Responsibility: Token operations
 */
export interface ITokenService {
    generateAccessToken(payload: IAuthPayload): string;
    generateRefreshToken(payload: IAuthPayload): string;
    generateTokenPair(payload: IAuthPayload): ITokenPair;
    verifyAccessToken(token: string): IAuthPayload;
    verifyRefreshToken(token: string): IAuthPayload;
}
/**
 * Password Service Interface
 * Single Responsibility: Password operations
 */
export interface IPasswordService {
    hash(password: string): Promise<string>;
    compare(password: string, hash: string): Promise<boolean>;
    validate(password: string): {
        isValid: boolean;
        errors: string[];
    };
}
/**
 * Auth Payload (minimal data in token)
 */
export interface IAuthPayload {
    userId: string;
    username: string;
    role: UserRole;
}
/**
 * Create User DTO
 */
export interface ICreateUserDto {
    username: string;
    password: string;
    email?: string | null;
    phone?: string | null;
    fullName: string;
    role: UserRole;
    monthlySalary?: number | null;
    salaryPayDay?: number | null;
    hireDate?: Date | null;
    permissions?: IPermissionData[];
}
/**
 * Update User DTO
 */
export interface IUpdateUserDto {
    username?: string;
    email?: string | null;
    phone?: string | null;
    fullName?: string;
    role?: UserRole;
    monthlySalary?: number | null;
    salaryPayDay?: number | null;
    hireDate?: Date | null;
}
/**
 * User Query DTO
 */
export interface IUserQueryDto {
    page?: number;
    limit?: number;
    role?: UserRole;
    status?: string;
    search?: string;
}
//# sourceMappingURL=IAuthService.d.ts.map