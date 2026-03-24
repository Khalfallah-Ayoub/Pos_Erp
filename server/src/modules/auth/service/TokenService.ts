import jwt, { SignOptions } from 'jsonwebtoken';
import { ITokenService, IAuthPayload, ITokenPair } from '../interfaces';
import { env } from '../../../config';
import { UnauthorizedException } from '../../../shared/exceptions';

/**
 * Token Service
 * Single Responsibility: Handles JWT token operations
 */
export class TokenService implements ITokenService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessExpiresIn: string;
  private readonly refreshExpiresIn: string;

  constructor() {
    this.accessSecret = env.jwt.accessSecret;
    this.refreshSecret = env.jwt.refreshSecret;
    this.accessExpiresIn = env.jwt.accessExpiresIn;
    this.refreshExpiresIn = env.jwt.refreshExpiresIn;
  }

  generateAccessToken(payload: IAuthPayload): string {
    return jwt.sign(payload, this.accessSecret, {
      expiresIn: this.accessExpiresIn,
    } as any);
  }

  generateRefreshToken(payload: IAuthPayload): string {
    return jwt.sign(payload, this.refreshSecret, {
      expiresIn: this.refreshExpiresIn,
    } as any);
  }

  generateTokenPair(payload: IAuthPayload): ITokenPair {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  verifyAccessToken(token: string): IAuthPayload {
    try {
      const decoded = jwt.verify(token, this.accessSecret) as IAuthPayload;
      return {
        userId: decoded.userId,
        username: decoded.username,
        role: decoded.role,
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException('انتهت صلاحية الجلسة');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedException('رمز غير صالح');
      }
      throw new UnauthorizedException('فشل التحقق من الرمز');
    }
  }

  verifyRefreshToken(token: string): IAuthPayload {
    try {
      const decoded = jwt.verify(token, this.refreshSecret) as IAuthPayload;
      return {
        userId: decoded.userId,
        username: decoded.username,
        role: decoded.role,
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException('انتهت صلاحية رمز التحديث');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedException('رمز تحديث غير صالح');
      }
      throw new UnauthorizedException('فشل التحقق من رمز التحديث');
    }
  }
}
