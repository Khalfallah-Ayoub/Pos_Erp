import { Request, Response, NextFunction } from 'express';
import { ISupplierService } from '../interfaces';
import {
  createSupplierSchema,
  updateSupplierSchema,
  supplierQuerySchema,
  balanceOperationSchema,
} from '../dto/supplier.dto';
import { SupplierResponseDto } from '../dto/response.dto';
import { ResponseDto, calculatePaginationMeta } from '../../../shared/dto';
import {
  ValidationException,
  NotFoundException,
  ConflictException,
} from '../../../shared/exceptions';
import { HTTP_STATUS } from '../../../config';
import {
  SupplierNotFoundError,
  DuplicateSupplierError,
  InvalidBalanceError,
} from '../service';

/**
 * Supplier Controller
 * Single Responsibility: Handles HTTP requests for supplier management
 */
export class SupplierController {
  constructor(private readonly supplierService: ISupplierService) {}

  /**
   * POST /api/suppliers
   * Create a new supplier
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = createSupplierSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const supplier = await this.supplierService.createSupplier(validation.data);

      const response = SupplierResponseDto.fromEntity(supplier);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'تم إنشاء المورد بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers
   * Get all suppliers with pagination
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = supplierQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { suppliers, total, pagination } = await this.supplierService.getAllSuppliers(
        validation.data
      );

      const response = SupplierResponseDto.fromEntities(suppliers);
      const paginationMeta = calculatePaginationMeta(pagination.page, pagination.limit, total);

      res.status(HTTP_STATUS.OK).json(ResponseDto.paginated(response, paginationMeta));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers/active
   * Get all active suppliers
   */
  getActive = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const suppliers = await this.supplierService.getActiveSuppliers();

      const response = SupplierResponseDto.fromEntities(suppliers);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers/with-debt
   * Get all suppliers with outstanding debt
   */
  getWithDebt = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const suppliers = await this.supplierService.getSuppliersWithDebt();

      const response = SupplierResponseDto.fromEntities(suppliers);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers/statistics
   * Get supplier statistics
   */
  getStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const statistics = await this.supplierService.getStatistics();

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(statistics));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers/search
   * Search suppliers by name, phone, email, or tax number
   */
  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query.q as string;
      if (!query) {
        throw new ValidationException([{ field: 'q', message: 'Search query is required' }]);
      }

      const suppliers = await this.supplierService.searchSuppliers(query);

      const response = SupplierResponseDto.fromEntities(suppliers);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers/:id
   * Get supplier by ID
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const supplier = await this.supplierService.getSupplierById(id);

      const response = SupplierResponseDto.fromEntity(supplier);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers/:id/details
   * Get supplier with relations (purchase orders, payments)
   */
  getDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const supplier = await this.supplierService.getSupplierById(id);

      const response = SupplierResponseDto.fromEntity(supplier);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * PUT /api/suppliers/:id
   * Update supplier
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = updateSupplierSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const supplier = await this.supplierService.updateSupplier(id, validation.data);

      const response = SupplierResponseDto.fromEntity(supplier);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تحديث المورد بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * DELETE /api/suppliers/:id
   * Delete supplier (soft delete)
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.supplierService.deleteSupplier(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم حذف المورد بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/suppliers/:id/activate
   * Activate supplier
   */
  activate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.supplierService.activateSupplier(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم تفعيل المورد بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/suppliers/:id/deactivate
   * Deactivate supplier
   */
  deactivate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.supplierService.deactivateSupplier(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم تعطيل المورد بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/suppliers/:id/restore
   * Restore soft-deleted supplier
   */
  restore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.supplierService.restoreSupplier(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم استرجاع المورد بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/suppliers/:id/balance
   * Get supplier balance
   */
  getBalance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const balance = await this.supplierService.getSupplierBalance(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success({ balance }));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/suppliers/:id/payment
   * Record a payment to supplier
   */
  recordPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = balanceOperationSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const supplier = await this.supplierService.recordPayment(id, validation.data.amount);

      const response = SupplierResponseDto.fromEntity(supplier);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تسجيل الدفعة بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/suppliers/:id/purchase
   * Record a purchase from supplier
   */
  recordPurchase = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = balanceOperationSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const supplier = await this.supplierService.recordPurchase(id, validation.data.amount);

      const response = SupplierResponseDto.fromEntity(supplier);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تسجيل المشتريات بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Helper: Handle service errors and convert to HTTP exceptions
   */
  private handleError(error: unknown, next: NextFunction): void {
    if (error instanceof SupplierNotFoundError) {
      next(new NotFoundException(error.message));
    } else if (error instanceof DuplicateSupplierError) {
      next(new ConflictException(error.message));
    } else if (error instanceof InvalidBalanceError) {
      next(new ValidationException([{ field: 'amount', message: error.message }]));
    } else {
      next(error);
    }
  }
}
