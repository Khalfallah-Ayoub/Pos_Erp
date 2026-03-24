import { IUserService, IUserRepository, IUserPermissionRepository, IPasswordService, ISafeUser, IUserWithPermissions, IUserPermission, ICreateUserDto, IUpdateUserDto, IUserQueryDto } from '../interfaces';
import { IPermissionData } from '../interfaces/IUserRepository';
/**
 * User Service
 * Single Responsibility: Handles user management operations
 * Dependency Inversion: Depends on abstractions (interfaces)
 */
export declare class UserService implements IUserService {
    private readonly userRepository;
    private readonly permissionRepository;
    private readonly passwordService;
    constructor(userRepository: IUserRepository, permissionRepository: IUserPermissionRepository, passwordService: IPasswordService);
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
    /**
     * Set all permissions for admin user
     */
    private setAdminPermissions;
    /**
     * Get all permissions with full access (for admin)
     */
    private getAllPermissions;
    private toSafeUser;
}
//# sourceMappingURL=UserService.d.ts.map