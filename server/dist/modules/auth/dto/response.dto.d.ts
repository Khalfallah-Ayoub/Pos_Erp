import { ISafeUser, IUserPermission, ITokenPair } from '../interfaces';
/**
 * User Response DTO
 * Transforms user entity to safe response format
 */
export declare class UserResponseDto {
    id: string;
    username: string;
    email: string | null;
    phone: string | null;
    fullName: string;
    role: string;
    status: string;
    monthlySalary: number | null;
    salaryPayDay: number | null;
    hireDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
    constructor(user: ISafeUser);
    static fromEntity(user: ISafeUser): UserResponseDto;
    static fromEntities(users: ISafeUser[]): UserResponseDto[];
}
/**
 * User with Permissions Response DTO
 */
export declare class UserWithPermissionsResponseDto extends UserResponseDto {
    permissions: PermissionResponseDto[];
    constructor(user: ISafeUser & {
        permissions: IUserPermission[];
    });
}
/**
 * Permission Response DTO
 */
export declare class PermissionResponseDto {
    feature: string;
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    constructor(permission: IUserPermission);
}
/**
 * Login Response DTO
 */
export declare class LoginResponseDto {
    user: UserResponseDto;
    tokens: ITokenPair;
    constructor(user: ISafeUser, tokens: ITokenPair);
}
/**
 * Token Response DTO
 */
export declare class TokenResponseDto {
    accessToken: string;
    refreshToken: string;
    constructor(tokens: ITokenPair);
}
//# sourceMappingURL=response.dto.d.ts.map