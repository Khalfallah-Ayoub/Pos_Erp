"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserPermissionRepository = void 0;
/**
 * User Permission Repository
 * Repository Pattern: Handles all database operations for UserPermission entity
 */
class UserPermissionRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findByUserId(userId) {
        const permissions = await this.prisma.userPermission.findMany({
            where: { userId },
        });
        return permissions;
    }
    async findByUserAndFeature(userId, feature) {
        const permission = await this.prisma.userPermission.findUnique({
            where: {
                userId_feature: {
                    userId,
                    feature,
                },
            },
        });
        return permission;
    }
    async upsert(userId, permission) {
        const result = await this.prisma.userPermission.upsert({
            where: {
                userId_feature: {
                    userId,
                    feature: permission.feature,
                },
            },
            create: {
                userId,
                feature: permission.feature,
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
        return result;
    }
    async upsertMany(userId, permissions) {
        // Use transaction for multiple upserts
        const results = await this.prisma.$transaction(permissions.map((permission) => this.prisma.userPermission.upsert({
            where: {
                userId_feature: {
                    userId,
                    feature: permission.feature,
                },
            },
            create: {
                userId,
                feature: permission.feature,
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
        })));
        return results;
    }
    async deleteByUserId(userId) {
        await this.prisma.userPermission.deleteMany({
            where: { userId },
        });
    }
    async deleteByUserAndFeature(userId, feature) {
        await this.prisma.userPermission.delete({
            where: {
                userId_feature: {
                    userId,
                    feature,
                },
            },
        });
    }
}
exports.UserPermissionRepository = UserPermissionRepository;
//# sourceMappingURL=UserPermissionRepository.js.map