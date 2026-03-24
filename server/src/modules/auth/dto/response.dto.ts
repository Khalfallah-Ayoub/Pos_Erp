import { ISafeUser, IUserPermission, ITokenPair } from '../interfaces';

/**
 * User Response DTO
 * Transforms user entity to safe response format
 */
export class UserResponseDto {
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

  constructor(user: ISafeUser) {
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

  static fromEntity(user: ISafeUser): UserResponseDto {
    return new UserResponseDto(user);
  }

  static fromEntities(users: ISafeUser[]): UserResponseDto[] {
    return users.map((user) => UserResponseDto.fromEntity(user));
  }
}

/**
 * User with Permissions Response DTO
 */
export class UserWithPermissionsResponseDto extends UserResponseDto {
  permissions: PermissionResponseDto[];

  constructor(user: ISafeUser & { permissions: IUserPermission[] }) {
    super(user);
    this.permissions = user.permissions.map((p) => new PermissionResponseDto(p));
  }
}

/**
 * Permission Response DTO
 */
export class PermissionResponseDto {
  feature: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;

  constructor(permission: IUserPermission) {
    this.feature = permission.feature;
    this.canView = permission.canView;
    this.canCreate = permission.canCreate;
    this.canEdit = permission.canEdit;
    this.canDelete = permission.canDelete;
  }
}

/**
 * Login Response DTO
 */
export class LoginResponseDto {
  user: UserResponseDto;
  tokens: ITokenPair;

  constructor(user: ISafeUser, tokens: ITokenPair) {
    this.user = new UserResponseDto(user);
    this.tokens = tokens;
  }
}

/**
 * Token Response DTO
 */
export class TokenResponseDto {
  accessToken: string;
  refreshToken: string;

  constructor(tokens: ITokenPair) {
    this.accessToken = tokens.accessToken;
    this.refreshToken = tokens.refreshToken;
  }
}
