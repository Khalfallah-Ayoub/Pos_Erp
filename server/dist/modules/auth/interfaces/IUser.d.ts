import { UserRole, UserStatus, FeatureType } from '../../../config/constants';
/**
 * User Entity Interface
 */
export interface IUser {
    id: string;
    username: string;
    email: string | null;
    phone: string | null;
    passwordHash: string;
    fullName: string;
    role: UserRole;
    status: UserStatus;
    fcmToken: string | null;
    deviceId: string | null;
    monthlySalary: number | null;
    salaryPayDay: number | null;
    hireDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    createdById: string | null;
}
/**
 * User Permission Interface
 */
export interface IUserPermission {
    id: string;
    userId: string;
    feature: FeatureType;
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    createdAt: Date;
    updatedAt: Date;
}
/**
 * User with Permissions
 */
export interface IUserWithPermissions extends IUser {
    permissions: IUserPermission[];
}
/**
 * Safe User (without password)
 */
export type ISafeUser = Omit<IUser, 'passwordHash'>;
/**
 * JWT Payload
 */
export interface IJwtPayload {
    userId: string;
    username: string;
    role: UserRole;
    iat?: number;
    exp?: number;
}
/**
 * Token Pair
 */
export interface ITokenPair {
    accessToken: string;
    refreshToken: string;
}
/**
 * Login Result
 */
export interface ILoginResult {
    user: ISafeUser;
    tokens: ITokenPair;
}
/**
 * Authenticated Request User
 */
export interface IAuthUser {
    userId: string;
    username: string;
    role: UserRole;
    permissions?: IUserPermission[];
}
//# sourceMappingURL=IUser.d.ts.map