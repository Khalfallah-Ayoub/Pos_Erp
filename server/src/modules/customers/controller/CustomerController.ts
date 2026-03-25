import { Request, Response, NextFunction } from 'express';
import { ICustomerService } from '../interfaces';
import {
  createCustomerSchema,
  updateCustomerSchema,
  updateCreditLimitSchema,
  customerSearchSchema,
  customerQuerySchema,
} from '../dto';
import {
  CustomerResponseDto,
  CustomerStatementResponseDto,
  CustomerStatisticsResponseDto,
} from '../dto/response.dto';
import { ResponseDto } from '../../../shared/dto';
import { HTTP_STATUS } from '../../../config/constants';
import {
  CustomerNotFoundError,
  DuplicatePhoneError,
  DuplicateEmailError,
  InvalidPhoneFormatError,
  InvalidCreditLimitError,
} from '../service';
import {
  ValidationException,
  NotFoundException,
  ConflictException,
  UnprocessableEntityException,
} from '../../../shared/exceptions';

export class CustomerController {
  constructor(private readonly customerService: ICustomerService) {}

  // ============================================================================
  // CRUD ENDPOINTS
  // ============================================================================

  /**
   * POST /api/customers
   * Create new customer
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate input
      const validation = createCustomerSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // Create customer
      const customer = await this.customerService.createCustomer(validation.data);

      // Response
      const response = CustomerResponseDto.fromEntity(customer);
      res.status(HTTP_STATUS.CREATED).json(
        ResponseDto.success(response, 'تم إنشاء العميل بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/customers
   * Get all customers with pagination
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate query
      const validation = customerQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // Get customers
      const result = await this.customerService.getAllCustomers(validation.data);

      // Response
      const response = CustomerResponseDto.fromEntities(result.customers);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(
          response,
          {
            page: validation.data.page,
            limit: validation.data.limit,
            total: result.total,
            totalPages: result.pagination.totalPages,
          }
        )
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/customers/:id
   * Get customer by ID
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      // Get customer
      const customer = await this.customerService.getCustomerById(id);
      if (!customer) {
        throw new CustomerNotFoundError(id);
      }

      // Response
      const response = CustomerResponseDto.fromEntity(customer);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * PUT /api/customers/:id
   * Update customer
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      // Validate input
      const validation = updateCustomerSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // Update customer
      const customer = await this.customerService.updateCustomer(id, validation.data);

      // Response
      const response = CustomerResponseDto.fromEntity(customer);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم تحديث العميل بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * DELETE /api/customers/:id
   * Soft delete customer
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      // Delete customer
      await this.customerService.deleteCustomer(id);

      // Response
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(null, 'تم حذف العميل بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/customers/:id/restore
   * Restore deleted customer
   */
  restore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      // Restore customer
      await this.customerService.restoreCustomer(id);

      // Get updated customer
      const customer = await this.customerService.getCustomerById(id);

      // Response
      const response = CustomerResponseDto.fromEntity(customer!);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم استعادة العميل بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  // ============================================================================
  // QUERY ENDPOINTS
  // ============================================================================

  /**
   * GET /api/customers/search
   * Search customers by name or phone
   */
  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate query
      const validation = customerSearchSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // Search customers
      const customers = await this.customerService.searchCustomers(
        validation.data.q,
        validation.data.limit
      );

      // Response
      const response = CustomerResponseDto.fromEntities(customers);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/customers/with-debt
   * Get customers with outstanding debt
   */
  getWithDebt = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Get customers
      const customers = await this.customerService.getCustomersWithDebt();

      // Response
      const response = CustomerResponseDto.fromEntities(customers);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/customers/high-value
   * Get top spending customers
   */
  getHighValue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 10, 100);

      // Get customers
      const customers = await this.customerService.getHighValueCustomers(limit);

      // Response
      const response = CustomerResponseDto.fromEntities(customers);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/customers/credit-exceeded
   * Get customers with exceeded credit limits
   */
  getCreditExceeded = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Get customers
      const customers = await this.customerService.getCustomersWithExceededCredit();

      // Response
      const response = CustomerResponseDto.fromEntities(customers);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  // ============================================================================
  // MANAGEMENT ENDPOINTS
  // ============================================================================

  /**
   * POST /api/customers/:id/update-credit-limit
   * Update customer credit limit
   */
  updateCreditLimit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      // Validate input
      const validation = updateCreditLimitSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // Update credit limit
      const customer = await this.customerService.updateCreditLimit(
        id,
        validation.data.creditLimit
      );

      // Response
      const response = CustomerResponseDto.fromEntity(customer);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم تحديث حد الائتمان بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/customers/:id/statement
   * Get customer account statement
   */
  getStatement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      // Get statement
      const statement = await this.customerService.getCustomerStatement(id);

      // Response
      const response = CustomerStatementResponseDto.fromEntity(statement);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  // ============================================================================
  // ANALYTICS ENDPOINTS
  // ============================================================================

  /**
   * GET /api/customers/statistics
   * Get system-wide customer statistics
   */
  getStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Get statistics
      const stats = await this.customerService.getStatistics();

      // Response
      const response = CustomerStatisticsResponseDto.fromEntity(stats);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  // ============================================================================
  // ERROR HANDLING
  // ============================================================================

  /**
   * Convert service errors to HTTP exceptions
   */
  private handleError(error: unknown, next: NextFunction): void {
    // Custom errors → HTTP exceptions
    if (error instanceof CustomerNotFoundError) {
      next(new NotFoundException('العميل غير موجود'));
    } else if (error instanceof DuplicatePhoneError) {
      next(new ConflictException(error.message));
    } else if (error instanceof DuplicateEmailError) {
      next(new ConflictException(error.message));
    } else if (error instanceof InvalidPhoneFormatError) {
      next(new ValidationException([{ field: 'phone', message: error.message }]));
    } else if (error instanceof InvalidCreditLimitError) {
      next(new UnprocessableEntityException([{ field: 'creditLimit', message: error.message }]));
    } else {
      // Pass unknown errors to global error handler
      next(error);
    }
  }
}
