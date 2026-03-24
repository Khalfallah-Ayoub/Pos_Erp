import { Request, Response, NextFunction } from 'express';
/**
 * Global Error Handler Middleware
 * Catches all errors and returns standardized response
 */
export declare const errorHandler: (error: Error, req: Request, res: Response, next: NextFunction) => void;
/**
 * Not Found Handler
 * Handles 404 errors for undefined routes
 */
export declare const notFoundHandler: (req: Request, res: Response) => void;
//# sourceMappingURL=errorHandler.d.ts.map