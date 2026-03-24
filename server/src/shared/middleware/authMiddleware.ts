import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config';
import { UnauthorizedException } from '../exceptions';
import { IAuthUser } from '../../modules/auth/interfaces';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: IAuthUser;
    }
  }
}

/**
 * Auth Middleware
 * Validates JWT token and attaches user to request
 */
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('رمز التحقق مطلوب');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('رمز التحقق مطلوب');
    }

    // Verify token
    const decoded = jwt.verify(token, env.jwt.accessSecret) as {
      userId: string;
      username: string;
      role: string;
    };

    // Attach user to request
    req.user = {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role as IAuthUser['role'],
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new UnauthorizedException('انتهت صلاحية الجلسة'));
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      next(new UnauthorizedException('رمز غير صالح'));
      return;
    }
    next(error);
  }
};

/**
 * Optional Auth Middleware
 * Attaches user if token exists, but doesn't require it
 */
export const optionalAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, env.jwt.accessSecret) as {
      userId: string;
      username: string;
      role: string;
    };

    req.user = {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role as IAuthUser['role'],
    };

    next();
  } catch {
    // Ignore errors for optional auth
    next();
  }
};
