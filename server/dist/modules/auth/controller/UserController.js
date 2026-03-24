"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const user_dto_1 = require("../dto/user.dto");
const response_dto_1 = require("../dto/response.dto");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
/**
 * User Controller
 * Single Responsibility: Handles HTTP requests for user management
 */
class UserController {
    userService;
    constructor(userService) {
        this.userService = userService;
    }
    /**
     * POST /api/users
     * Create a new user (Admin only)
     */
    create = async (req, res, next) => {
        try {
            // Only admin can create users
            this.requireAdmin(req);
            // Validate input
            const validation = user_dto_1.createUserSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const createdById = req.user.userId;
            const user = await this.userService.createUser(validation.data, createdById);
            const response = response_dto_1.UserResponseDto.fromEntity(user);
            res.status(config_1.HTTP_STATUS.CREATED).json(dto_1.ResponseDto.success(response, 'تم إنشاء المستخدم بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/users
     * Get all users (Admin only)
     */
    getAll = async (req, res, next) => {
        try {
            // Only admin can list users
            this.requireAdmin(req);
            // Validate query params
            const validation = user_dto_1.userQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { users, total } = await this.userService.getAllUsers(validation.data);
            const { page, limit } = validation.data;
            const response = response_dto_1.UserResponseDto.fromEntities(users);
            const pagination = (0, dto_1.calculatePaginationMeta)(page, limit, total);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.paginated(response, pagination));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/users/:id
     * Get user by ID (Admin only)
     */
    getById = async (req, res, next) => {
        try {
            // Only admin can view other users
            this.requireAdmin(req);
            const { id } = req.params;
            const user = await this.userService.getUserWithPermissions(id);
            const response = new response_dto_1.UserWithPermissionsResponseDto(user);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * PUT /api/users/:id
     * Update user (Admin only)
     */
    update = async (req, res, next) => {
        try {
            // Only admin can update users
            this.requireAdmin(req);
            const { id } = req.params;
            // Validate input
            const validation = user_dto_1.updateUserSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const user = await this.userService.updateUser(id, validation.data);
            const response = response_dto_1.UserResponseDto.fromEntity(user);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تحديث المستخدم بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * DELETE /api/users/:id
     * Delete user (Admin only)
     */
    delete = async (req, res, next) => {
        try {
            // Only admin can delete users
            this.requireAdmin(req);
            const { id } = req.params;
            // Cannot delete yourself
            if (id === req.user.userId) {
                throw new exceptions_1.ForbiddenException('لا يمكنك حذف حسابك الخاص');
            }
            await this.userService.deleteUser(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم حذف المستخدم بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * PUT /api/users/:id/permissions
     * Update user permissions (Admin only)
     */
    updatePermissions = async (req, res, next) => {
        try {
            // Only admin can update permissions
            this.requireAdmin(req);
            const { id } = req.params;
            // Validate input
            const validation = user_dto_1.updatePermissionsSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const permissions = await this.userService.updatePermissions(id, validation.data.permissions);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(permissions, 'تم تحديث الصلاحيات بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/users/:id/permissions
     * Get user permissions (Admin only)
     */
    getPermissions = async (req, res, next) => {
        try {
            // Only admin can view permissions
            this.requireAdmin(req);
            const { id } = req.params;
            const permissions = await this.userService.getUserPermissions(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(permissions));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/users/:id/activate
     * Activate user (Admin only)
     */
    activateUser = async (req, res, next) => {
        try {
            this.requireAdmin(req);
            const { id } = req.params;
            await this.userService.activateUser(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم تفعيل الحساب بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/users/:id/suspend
     * Suspend user (Admin only)
     */
    suspendUser = async (req, res, next) => {
        try {
            this.requireAdmin(req);
            const { id } = req.params;
            // Cannot suspend yourself
            if (id === req.user.userId) {
                throw new exceptions_1.ForbiddenException('لا يمكنك تعليق حسابك الخاص');
            }
            await this.userService.suspendUser(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم تعليق الحساب بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Helper: Require admin role
     */
    requireAdmin(req) {
        if (req.user?.role !== config_1.USER_ROLES.ADMIN) {
            throw new exceptions_1.ForbiddenException('هذا الإجراء متاح للمدير فقط');
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=UserController.js.map