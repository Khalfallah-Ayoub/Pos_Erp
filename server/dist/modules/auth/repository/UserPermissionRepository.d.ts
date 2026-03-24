import { PrismaClient, FeatureType } from '@prisma/client';
import { IUserPermissionRepository, IUserPermission, IPermissionData } from '../interfaces';
/**
 * User Permission Repository
 * Repository Pattern: Handles all database operations for UserPermission entity
 */
export declare class UserPermissionRepository implements IUserPermissionRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    findByUserId(userId: string): Promise<IUserPermission[]>;
    findByUserAndFeature(userId: string, feature: FeatureType): Promise<IUserPermission | null>;
    upsert(userId: string, permission: IPermissionData): Promise<IUserPermission>;
    upsertMany(userId: string, permissions: IPermissionData[]): Promise<IUserPermission[]>;
    deleteByUserId(userId: string): Promise<void>;
    deleteByUserAndFeature(userId: string, feature: FeatureType): Promise<void>;
}
//# sourceMappingURL=UserPermissionRepository.d.ts.map