import { Request, Response, NextFunction } from 'express';
import { IUserService } from '../interfaces';
import {
  createUserSchema,
  updateUserSchema,
  updatePermissionsSchema,
  userQuerySchema,
} from '../dto/user.dto';
import { UserResponseDto, UserWithPermissionsResponseDto } from '../dto/response.dto';
import { ResponseDto, calculatePaginationMeta } from '../../../shared/dto';
import { ValidationException, ForbiddenException } from '../../../shared/exceptions';
import { HTTP_STATUS, USER_ROLES } from '../../../config';

/**
 * User Controller
 * Single Responsibility: Handles HTTP requests for user management
 */
export class UserController {
  constructor(private readonly userService: IUserService) {}

  /**
   * POST /api/users
   * Create a new user (Admin only)
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Only admin can create users
      this.requireAdmin(req);

      // Validate input
      const validation = createUserSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const createdById = req.user!.userId;
      const user = await this.userService.createUser(validation.data, createdById);

      const response = UserResponseDto.fromEntity(user);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'تم إنشاء المستخدم بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/users
   * Get all users (Admin only)
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Only admin can list users
      this.requireAdmin(req);

      // Validate query params
      const validation = userQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { users, total } = await this.userService.getAllUsers(validation.data);
      const { page, limit } = validation.data;

      const response = UserResponseDto.fromEntities(users);
      const pagination = calculatePaginationMeta(page!, limit!, total);

      res.status(HTTP_STATUS.OK).json(ResponseDto.paginated(response, pagination));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/users/:id
   * Get user by ID (Admin only)
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Only admin can view other users
      this.requireAdmin(req);

      const { id } = req.params;
      const user = await this.userService.getUserWithPermissions(id);

      const response = new UserWithPermissionsResponseDto(user);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/users/:id
   * Update user (Admin only)
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Only admin can update users
      this.requireAdmin(req);

      const { id } = req.params;

      // Validate input
      const validation = updateUserSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const user = await this.userService.updateUser(id, validation.data);

      const response = UserResponseDto.fromEntity(user);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تحديث المستخدم بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/users/:id
   * Delete user (Admin only)
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Only admin can delete users
      this.requireAdmin(req);

      const { id } = req.params;

      // Cannot delete yourself
      if (id === req.user!.userId) {
        throw new ForbiddenException('لا يمكنك حذف حسابك الخاص');
      }

      await this.userService.deleteUser(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم حذف المستخدم بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/users/:id/permissions
   * Update user permissions (Admin only)
   */
  updatePermissions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Only admin can update permissions
      this.requireAdmin(req);

      const { id } = req.params;

      // Validate input
      const validation = updatePermissionsSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const permissions = await this.userService.updatePermissions(id, validation.data.permissions);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(permissions, 'تم تحديث الصلاحيات بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/users/:id/permissions
   * Get user permissions (Admin only)
   */
  getPermissions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Only admin can view permissions
      this.requireAdmin(req);

      const { id } = req.params;
      const permissions = await this.userService.getUserPermissions(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(permissions));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/users/:id/activate
   * Activate user (Admin only)
   */
  activateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      this.requireAdmin(req);

      const { id } = req.params;
      await this.userService.activateUser(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم تفعيل الحساب بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/users/:id/suspend
   * Suspend user (Admin only)
   */
  suspendUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      this.requireAdmin(req);

      const { id } = req.params;

      // Cannot suspend yourself
      if (id === req.user!.userId) {
        throw new ForbiddenException('لا يمكنك تعليق حسابك الخاص');
      }

      await this.userService.suspendUser(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم تعليق الحساب بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Helper: Require admin role
   */
  private requireAdmin(req: Request): void {
    if (req.user?.role !== USER_ROLES.ADMIN) {
      throw new ForbiddenException('هذا الإجراء متاح للمدير فقط');
    }
  }
}
