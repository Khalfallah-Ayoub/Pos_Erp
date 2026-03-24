import { Request, Response, NextFunction } from 'express';
import { IAuthService, IUserService } from '../interfaces';
import {
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  registerDeviceSchema,
} from '../dto/auth.dto';
import { LoginResponseDto, TokenResponseDto } from '../dto/response.dto';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException } from '../../../shared/exceptions';
import { HTTP_STATUS } from '../../../config';

/**
 * Auth Controller
 * Single Responsibility: Handles HTTP requests for authentication
 */
export class AuthController {
  constructor(
    private readonly authService: IAuthService,
    private readonly userService: IUserService
  ) {}

  /**
   * POST /api/auth/login
   */
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate input
      const validation = loginSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { username, password } = validation.data;
      const result = await this.authService.login(username, password);

      const response = new LoginResponseDto(result.user, result.tokens);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تسجيل الدخول بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/logout
   */
  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (userId) {
        await this.authService.logout(userId);
      }

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم تسجيل الخروج بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/refresh
   */
  refreshTokens = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate input
      const validation = refreshTokenSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { refreshToken } = validation.data;
      const tokens = await this.authService.refreshTokens(refreshToken);

      const response = new TokenResponseDto(tokens);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تجديد الرموز بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/auth/me
   */
  getCurrentUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const user = await this.userService.getUserWithPermissions(userId);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(user));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/change-password
   */
  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate input
      const validation = changePasswordSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const userId = req.user!.userId;
      const { oldPassword, newPassword } = validation.data;

      await this.authService.changePassword(userId, oldPassword, newPassword);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم تغيير كلمة المرور بنجاح'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/register-device
   */
  registerDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate input
      const validation = registerDeviceSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // TODO: Implement device registration for FCM
      // This would update the user's fcmToken and deviceId

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم تسجيل الجهاز بنجاح'));
    } catch (error) {
      next(error);
    }
  };
}
