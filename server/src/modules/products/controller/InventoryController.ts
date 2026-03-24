import { Request, Response, NextFunction } from 'express';
import { IInventoryService, IProductService } from '../interfaces';
import {
  inventoryOperationSchema,
  transferStockSchema,
  stockMovementQuerySchema,
} from '../dto/inventory.dto';
import { StockMovementResponseDto, InventorySummaryResponseDto, ProductResponseDto } from '../dto/response.dto';
import { ResponseDto, calculatePaginationMeta } from '../../../shared/dto';
import {
  ValidationException,
  NotFoundException,
} from '../../../shared/exceptions';
import { HTTP_STATUS } from '../../../config';
import {
  ProductNotFoundError,
  InsufficientStockError,
  InvalidQuantityError,
} from '../service';

/**
 * Inventory Controller
 * Single Responsibility: Handles HTTP requests for inventory/stock management
 */
export class InventoryController {
  constructor(
    private readonly inventoryService: IInventoryService,
    private readonly productService: IProductService
  ) {}

  /**
   * POST /api/products/:id/inventory/add
   * Add stock to a product
   */
  addStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = inventoryOperationSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      if (validation.data.quantity <= 0) {
        throw new ValidationException([
          { field: 'quantity', message: 'Quantity must be greater than 0' },
        ]);
      }

      const movement = await this.inventoryService.addStock(
        id,
        validation.data.quantity,
        validation.data.reason,
        validation.data.reference
      );

      const response = StockMovementResponseDto.fromEntity(movement);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم إضافة المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/products/:id/inventory/remove
   * Remove stock from a product
   */
  removeStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = inventoryOperationSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      if (validation.data.quantity <= 0) {
        throw new ValidationException([
          { field: 'quantity', message: 'Quantity must be greater than 0' },
        ]);
      }

      const movement = await this.inventoryService.removeStock(
        id,
        validation.data.quantity,
        validation.data.reason,
        validation.data.reference
      );

      const response = StockMovementResponseDto.fromEntity(movement);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم إزالة المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/products/:id/inventory/adjust
   * Adjust stock (add or subtract)
   */
  adjustStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = inventoryOperationSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const movement = await this.inventoryService.adjustStock(
        id,
        validation.data.quantity,
        validation.data.reason
      );

      const response = StockMovementResponseDto.fromEntity(movement);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تعديل المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/products/inventory/transfer
   * Transfer stock between products
   */
  transfer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = transferStockSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      if (validation.data.quantity <= 0) {
        throw new ValidationException([
          { field: 'quantity', message: 'Quantity must be greater than 0' },
        ]);
      }

      const result = await this.inventoryService.transferStock(
        validation.data.fromProductId,
        validation.data.toProductId,
        validation.data.quantity,
        validation.data.reason
      );

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(result, 'تم نقل المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/:id/inventory/balance
   * Get current stock balance for a product
   */
  getBalance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const balance = await this.inventoryService.getCurrentBalance(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(balance));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/:id/movements
   * Get stock movements for a product with pagination
   */
  getMovements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = stockMovementQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { movements, total, pagination } = await this.inventoryService.getMovements(
        id,
        validation.data.page,
        validation.data.limit
      );

      const response = StockMovementResponseDto.fromEntities(movements);
      const paginationMeta = calculatePaginationMeta(pagination.page, pagination.limit, total);

      res.status(HTTP_STATUS.OK).json(ResponseDto.paginated(response, paginationMeta));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/:id/movements/by-type
   * Get stock movements filtered by type
   */
  getMovementsByType = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { type } = req.query;

      if (!type || typeof type !== 'string') {
        throw new ValidationException([
          { field: 'type', message: 'Movement type is required' },
        ]);
      }

      const movements = await this.inventoryService.getMovementsByType(id, type);

      const response = StockMovementResponseDto.fromEntities(movements);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/inventory/low-stock
   * Get all products with stock below reorder level
   */
  getLowStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = stockMovementQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const products = await this.productService.getLowStockProducts();

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(ProductResponseDto.fromEntities(products))
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/inventory/summary
   * Get inventory summary statistics
   */
  getSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const summary = await this.inventoryService.getInventorySummary();

      const response = InventorySummaryResponseDto.fromEntity(summary);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/inventory/report
   * Get comprehensive inventory report
   */
  getReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const report = await this.inventoryService.getInventoryReport();

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(report));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Helper: Handle service errors and convert to HTTP exceptions
   */
  private handleError(error: unknown, next: NextFunction): void {
    if (error instanceof ProductNotFoundError) {
      next(new NotFoundException(error.message));
    } else if (error instanceof InsufficientStockError) {
      next(
        new ValidationException([
          { field: 'quantity', message: error.message },
        ])
      );
    } else if (error instanceof InvalidQuantityError) {
      next(
        new ValidationException([
          { field: 'quantity', message: error.message },
        ])
      );
    } else if (error instanceof ValidationException) {
      next(error);
    } else {
      next(error);
    }
  }
}
