import { Request, Response, NextFunction } from 'express';
import { IPurchaseOrderService } from '../interfaces';
export declare class PurchaseOrderController {
    private readonly service;
    constructor(service: IPurchaseOrderService);
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    restore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    order: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    receive: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    cancel: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    approve: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getItems: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    addItem: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    updateItem: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    removeItem: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    receiveItem: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getPayments: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    recordPayment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getBySupplierId: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getByStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    search: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getAnalytics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=PurchaseOrderController.d.ts.map