import { PrismaClient, Prisma } from '@prisma/client';
import {
  IUserPermissionRepository,
  IUserPermission,
  IPermissionData,
} from '../interfaces';
import { FeatureType } from '../../../config/constants';

/**
 * User Permission Repository
 * Repository Pattern: Handles all database operations for UserPermission entity
 */
export class UserPermissionRepository implements IUserPermissionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUserId(userId: string): Promise<IUserPermission[]> {
    const permissions = await this.prisma.userPermission.findMany({
      where: { userId },
    });
    return permissions as IUserPermission[];
  }

  async findByUserAndFeature(
    userId: string,
    feature: FeatureType
  ): Promise<IUserPermission | null> {
    const permission = await this.prisma.userPermission.findUnique({
      where: {
        userId_feature: {
          userId,
          feature: feature as Prisma.EnumFeatureTypeFieldUpdateOperationsInput['set'],
        },
      },
    });
    return permission as IUserPermission | null;
  }

  async upsert(userId: string, permission: IPermissionData): Promise<IUserPermission> {
    const result = await this.prisma.userPermission.upsert({
      where: {
        userId_feature: {
          userId,
          feature: permission.feature as Prisma.EnumFeatureTypeFieldUpdateOperationsInput['set'],
        },
      },
      create: {
        userId,
        feature: permission.feature as Prisma.EnumFeatureTypeFieldUpdateOperationsInput['set'],
        canView: permission.canView,
        canCreate: permission.canCreate,
        canEdit: permission.canEdit,
        canDelete: permission.canDelete,
      },
      update: {
        canView: permission.canView,
        canCreate: permission.canCreate,
        canEdit: permission.canEdit,
        canDelete: permission.canDelete,
      },
    });
    return result as IUserPermission;
  }

  async upsertMany(userId: string, permissions: IPermissionData[]): Promise<IUserPermission[]> {
    // Use transaction for multiple upserts
    const results = await this.prisma.$transaction(
      permissions.map((permission) =>
        this.prisma.userPermission.upsert({
          where: {
            userId_feature: {
              userId,
              feature: permission.feature as Prisma.EnumFeatureTypeFieldUpdateOperationsInput['set'],
            },
          },
          create: {
            userId,
            feature: permission.feature as Prisma.EnumFeatureTypeFieldUpdateOperationsInput['set'],
            canView: permission.canView,
            canCreate: permission.canCreate,
            canEdit: permission.canEdit,
            canDelete: permission.canDelete,
          },
          update: {
            canView: permission.canView,
            canCreate: permission.canCreate,
            canEdit: permission.canEdit,
            canDelete: permission.canDelete,
          },
        })
      )
    );
    return results as IUserPermission[];
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.prisma.userPermission.deleteMany({
      where: { userId },
    });
  }

  async deleteByUserAndFeature(userId: string, feature: FeatureType): Promise<void> {
    await this.prisma.userPermission.delete({
      where: {
        userId_feature: {
          userId,
          feature: feature as Prisma.EnumFeatureTypeFieldUpdateOperationsInput['set'],
        },
      },
    });
  }
}
