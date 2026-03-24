import {
  IAuthService,
  IUserRepository,
  ITokenService,
  IPasswordService,
  ILoginResult,
  ITokenPair,
  IAuthPayload,
  ISafeUser,
} from '../interfaces';
import { UnauthorizedException } from '../../../shared/exceptions';
import { logger, USER_STATUS } from '../../../config';

/**
 * Auth Service
 * Single Responsibility: Handles authentication operations
 * Dependency Inversion: Depends on abstractions (interfaces)
 */
export class AuthService implements IAuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenService: ITokenService,
    private readonly passwordService: IPasswordService
  ) {}

  async login(username: string, password: string): Promise<ILoginResult> {
    // Find user by username
    const user = await this.userRepository.findByUsername(username);

    if (!user) {
      logger.warn(`Login attempt failed: user not found - ${username}`);
      throw new UnauthorizedException('اسم المستخدم أو كلمة المرور غير صحيحة');
    }

    // Check if user is active
    if (user.status !== USER_STATUS.ACTIVE) {
      logger.warn(`Login attempt failed: user inactive - ${username}`);
      throw new UnauthorizedException('الحساب غير نشط. يرجى التواصل مع المدير');
    }

    // Check if user is deleted
    if (user.deletedAt) {
      logger.warn(`Login attempt failed: user deleted - ${username}`);
      throw new UnauthorizedException('اسم المستخدم أو كلمة المرور غير صحيحة');
    }

    // Verify password
    const isPasswordValid = await this.passwordService.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      logger.warn(`Login attempt failed: invalid password - ${username}`);
      throw new UnauthorizedException('اسم المستخدم أو كلمة المرور غير صحيحة');
    }

    // Generate tokens
    const payload: IAuthPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
    };

    const tokens = this.tokenService.generateTokenPair(payload);

    // Remove password from user object
    const safeUser = this.toSafeUser(user);

    logger.info(`User logged in successfully: ${username}`);

    return {
      user: safeUser,
      tokens,
    };
  }

  async logout(userId: string): Promise<void> {
    // In a more complete implementation, you might want to:
    // - Invalidate refresh tokens in a blacklist
    // - Clear FCM tokens
    // - Log the logout event

    logger.info(`User logged out: ${userId}`);
  }

  async refreshTokens(refreshToken: string): Promise<ITokenPair> {
    // Verify refresh token
    const payload = this.tokenService.verifyRefreshToken(refreshToken);

    // Check if user still exists and is active
    const user = await this.userRepository.findById(payload.userId);

    if (!user || user.status !== USER_STATUS.ACTIVE || user.deletedAt) {
      throw new UnauthorizedException('المستخدم غير موجود أو غير نشط');
    }

    // Generate new token pair
    const newPayload: IAuthPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
    };

    return this.tokenService.generateTokenPair(newPayload);
  }

  async validateAccessToken(token: string): Promise<IAuthPayload> {
    const payload = this.tokenService.verifyAccessToken(token);

    // Optionally verify user still exists and is active
    const user = await this.userRepository.findById(payload.userId);

    if (!user || user.status !== USER_STATUS.ACTIVE || user.deletedAt) {
      throw new UnauthorizedException('المستخدم غير موجود أو غير نشط');
    }

    return payload;
  }

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedException('المستخدم غير موجود');
    }

    // Verify old password
    const isOldPasswordValid = await this.passwordService.compare(
      oldPassword,
      user.passwordHash
    );

    if (!isOldPasswordValid) {
      throw new UnauthorizedException('كلمة المرور الحالية غير صحيحة');
    }

    // Validate new password
    const validation = this.passwordService.validate(newPassword);
    if (!validation.isValid) {
      throw new UnauthorizedException(validation.errors.join(', '));
    }

    // Hash new password
    const newPasswordHash = await this.passwordService.hash(newPassword);

    // Update password
    await this.userRepository.update(userId, { passwordHash: newPasswordHash });

    logger.info(`Password changed for user: ${userId}`);
  }

  private toSafeUser(user: { passwordHash: string; [key: string]: unknown }): ISafeUser {
    const { passwordHash, ...safeUser } = user;
    return safeUser as ISafeUser;
  }
}
