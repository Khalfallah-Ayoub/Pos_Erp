import { Request, Response, NextFunction } from 'express';
/**
 * Controller Interface
 * Single Responsibility: Only handles HTTP layer
 */
export interface IController {
    create?(req: Request, res: Response, next: NextFunction): Promise<void>;
    getAll?(req: Request, res: Response, next: NextFunction): Promise<void>;
    getById?(req: Request, res: Response, next: NextFunction): Promise<void>;
    update?(req: Request, res: Response, next: NextFunction): Promise<void>;
    delete?(req: Request, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=IController.d.ts.map