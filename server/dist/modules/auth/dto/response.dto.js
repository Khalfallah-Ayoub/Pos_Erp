"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenResponseDto = exports.LoginResponseDto = exports.PermissionResponseDto = exports.UserWithPermissionsResponseDto = exports.UserResponseDto = void 0;
/**
 * User Response DTO
 * Transforms user entity to safe response format
 */
class UserResponseDto {
    id;
    username;
    email;
    phone;
    fullName;
    role;
    status;
    monthlySalary;
    salaryPayDay;
    hireDate;
    createdAt;
    updatedAt;
    constructor(user) {
        this.id = user.id;
        this.username = user.username;
        this.email = user.email;
        this.phone = user.phone;
        this.fullName = user.fullName;
        this.role = user.role;
        this.status = user.status;
        this.monthlySalary = user.monthlySalary;
        this.salaryPayDay = user.salaryPayDay;
        this.hireDate = user.hireDate;
        this.createdAt = user.createdAt;
        this.updatedAt = user.updatedAt;
    }
    static fromEntity(user) {
        return new UserResponseDto(user);
    }
    static fromEntities(users) {
        return users.map((user) => UserResponseDto.fromEntity(user));
    }
}
exports.UserResponseDto = UserResponseDto;
/**
 * User with Permissions Response DTO
 */
class UserWithPermissionsResponseDto extends UserResponseDto {
    permissions;
    constructor(user) {
        super(user);
        this.permissions = user.permissions.map((p) => new PermissionResponseDto(p));
    }
}
exports.UserWithPermissionsResponseDto = UserWithPermissionsResponseDto;
/**
 * Permission Response DTO
 */
class PermissionResponseDto {
    feature;
    canView;
    canCreate;
    canEdit;
    canDelete;
    constructor(permission) {
        this.feature = permission.feature;
        this.canView = permission.canView;
        this.canCreate = permission.canCreate;
        this.canEdit = permission.canEdit;
        this.canDelete = permission.canDelete;
    }
}
exports.PermissionResponseDto = PermissionResponseDto;
/**
 * Login Response DTO
 */
class LoginResponseDto {
    user;
    tokens;
    constructor(user, tokens) {
        this.user = new UserResponseDto(user);
        this.tokens = tokens;
    }
}
exports.LoginResponseDto = LoginResponseDto;
/**
 * Token Response DTO
 */
class TokenResponseDto {
    accessToken;
    refreshToken;
    constructor(tokens) {
        this.accessToken = tokens.accessToken;
        this.refreshToken = tokens.refreshToken;
    }
}
exports.TokenResponseDto = TokenResponseDto;
//# sourceMappingURL=response.dto.js.map