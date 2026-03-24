import { Request, Response, NextFunction } from 'express';
import { logger } from '../../config';

/**
 * Logger Middleware
 * Logs all incoming requests
 */
export const loggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const start = Date.now();

  // Log request
  logger.info(`→ ${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.userId,
  });

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? 'warn' : 'info';

    logger[level](`← ${req.method} ${req.path} ${res.statusCode} (${duration}ms)`, {
      statusCode: res.statusCode,
      duration,
      userId: req.user?.userId,
    });
  });

  next();
};
