"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerController = void 0;
const dto_1 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
const dto_2 = require("../../../shared/dto");
const constants_1 = require("../../../config/constants");
const service_1 = require("../service");
const exceptions_1 = require("../../../shared/exceptions");
class CustomerController {
    customerService;
    constructor(customerService) {
        this.customerService = customerService;
    }
    // ============================================================================
    // CRUD ENDPOINTS
    // ============================================================================
    /**
     * POST /api/customers
     * Create new customer
     */
    create = async (req, res, next) => {
        try {
            // Validate input
            const validation = dto_1.createCustomerSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // Create customer
            const customer = await this.customerService.createCustomer(validation.data);
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntity(customer);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response, 'تم إنشاء العميل بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/customers
     * Get all customers with pagination
     */
    getAll = async (req, res, next) => {
        try {
            // Validate query
            const validation = dto_1.customerQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // Get customers
            const result = await this.customerService.getAllCustomers(validation.data);
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntities(result.customers);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: result.pagination.totalPages,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/customers/:id
     * Get customer by ID
     */
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            // Get customer
            const customer = await this.customerService.getCustomerById(id);
            if (!customer) {
                throw new service_1.CustomerNotFoundError(id);
            }
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntity(customer);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * PUT /api/customers/:id
     * Update customer
     */
    update = async (req, res, next) => {
        try {
            const { id } = req.params;
            // Validate input
            const validation = dto_1.updateCustomerSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // Update customer
            const customer = await this.customerService.updateCustomer(id, validation.data);
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntity(customer);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, 'تم تحديث العميل بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * DELETE /api/customers/:id
     * Soft delete customer
     */
    delete = async (req, res, next) => {
        try {
            const { id } = req.params;
            // Delete customer
            await this.customerService.deleteCustomer(id);
            // Response
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(null, 'تم حذف العميل بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/customers/:id/restore
     * Restore deleted customer
     */
    restore = async (req, res, next) => {
        try {
            const { id } = req.params;
            // Restore customer
            await this.customerService.restoreCustomer(id);
            // Get updated customer
            const customer = await this.customerService.getCustomerById(id);
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntity(customer);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, 'تم استعادة العميل بنجاح'));
        }
        catch (error) {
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
    search = async (req, res, next) => {
        try {
            // Validate query
            const validation = dto_1.customerSearchSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // Search customers
            const customers = await this.customerService.searchCustomers(validation.data.q, validation.data.limit);
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntities(customers);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/customers/with-debt
     * Get customers with outstanding debt
     */
    getWithDebt = async (req, res, next) => {
        try {
            // Get customers
            const customers = await this.customerService.getCustomersWithDebt();
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntities(customers);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/customers/high-value
     * Get top spending customers
     */
    getHighValue = async (req, res, next) => {
        try {
            const limit = Math.min(parseInt(req.query.limit) || 10, 100);
            // Get customers
            const customers = await this.customerService.getHighValueCustomers(limit);
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntities(customers);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/customers/credit-exceeded
     * Get customers with exceeded credit limits
     */
    getCreditExceeded = async (req, res, next) => {
        try {
            // Get customers
            const customers = await this.customerService.getCustomersWithExceededCredit();
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntities(customers);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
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
    updateCreditLimit = async (req, res, next) => {
        try {
            const { id } = req.params;
            // Validate input
            const validation = dto_1.updateCreditLimitSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // Update credit limit
            const customer = await this.customerService.updateCreditLimit(id, validation.data.creditLimit);
            // Response
            const response = response_dto_1.CustomerResponseDto.fromEntity(customer);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, 'تم تحديث حد الائتمان بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/customers/:id/statement
     * Get customer account statement
     */
    getStatement = async (req, res, next) => {
        try {
            const { id } = req.params;
            // Get statement
            const statement = await this.customerService.getCustomerStatement(id);
            // Response
            const response = response_dto_1.CustomerStatementResponseDto.fromEntity(statement);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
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
    getStatistics = async (req, res, next) => {
        try {
            // Get statistics
            const stats = await this.customerService.getStatistics();
            // Response
            const response = response_dto_1.CustomerStatisticsResponseDto.fromEntity(stats);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    // ============================================================================
    // ERROR HANDLING
    // ============================================================================
    /**
     * Convert service errors to HTTP exceptions
     */
    handleError(error, next) {
        // Custom errors → HTTP exceptions
        if (error instanceof service_1.CustomerNotFoundError) {
            next(new exceptions_1.NotFoundException('العميل غير موجود'));
        }
        else if (error instanceof service_1.DuplicatePhoneError) {
            next(new exceptions_1.ConflictException(error.message));
        }
        else if (error instanceof service_1.DuplicateEmailError) {
            next(new exceptions_1.ConflictException(error.message));
        }
        else if (error instanceof service_1.InvalidPhoneFormatError) {
            next(new exceptions_1.ValidationException([{ field: 'phone', message: error.message }]));
        }
        else if (error instanceof service_1.InvalidCreditLimitError) {
            next(new exceptions_1.UnprocessableEntityException([{ field: 'creditLimit', message: error.message }]));
        }
        else {
            // Pass unknown errors to global error handler
            next(error);
        }
    }
}
exports.CustomerController = CustomerController;
//# sourceMappingURL=CustomerController.js.map