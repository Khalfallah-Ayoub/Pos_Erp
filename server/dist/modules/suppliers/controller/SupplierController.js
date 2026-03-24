"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierController = void 0;
const supplier_dto_1 = require("../dto/supplier.dto");
const response_dto_1 = require("../dto/response.dto");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
const service_1 = require("../service");
/**
 * Supplier Controller
 * Single Responsibility: Handles HTTP requests for supplier management
 */
class SupplierController {
    supplierService;
    constructor(supplierService) {
        this.supplierService = supplierService;
    }
    /**
     * POST /api/suppliers
     * Create a new supplier
     */
    create = async (req, res, next) => {
        try {
            const validation = supplier_dto_1.createSupplierSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const supplier = await this.supplierService.createSupplier(validation.data);
            const response = response_dto_1.SupplierResponseDto.fromEntity(supplier);
            res.status(config_1.HTTP_STATUS.CREATED).json(dto_1.ResponseDto.success(response, 'تم إنشاء المورد بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers
     * Get all suppliers with pagination
     */
    getAll = async (req, res, next) => {
        try {
            const validation = supplier_dto_1.supplierQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { suppliers, total, pagination } = await this.supplierService.getAllSuppliers(validation.data);
            const response = response_dto_1.SupplierResponseDto.fromEntities(suppliers);
            const paginationMeta = (0, dto_1.calculatePaginationMeta)(pagination.page, pagination.limit, total);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.paginated(response, paginationMeta));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers/active
     * Get all active suppliers
     */
    getActive = async (req, res, next) => {
        try {
            const suppliers = await this.supplierService.getActiveSuppliers();
            const response = response_dto_1.SupplierResponseDto.fromEntities(suppliers);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers/with-debt
     * Get all suppliers with outstanding debt
     */
    getWithDebt = async (req, res, next) => {
        try {
            const suppliers = await this.supplierService.getSuppliersWithDebt();
            const response = response_dto_1.SupplierResponseDto.fromEntities(suppliers);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers/statistics
     * Get supplier statistics
     */
    getStatistics = async (req, res, next) => {
        try {
            const statistics = await this.supplierService.getStatistics();
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(statistics));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers/search
     * Search suppliers by name, phone, email, or tax number
     */
    search = async (req, res, next) => {
        try {
            const query = req.query.q;
            if (!query) {
                throw new exceptions_1.ValidationException([{ field: 'q', message: 'Search query is required' }]);
            }
            const suppliers = await this.supplierService.searchSuppliers(query);
            const response = response_dto_1.SupplierResponseDto.fromEntities(suppliers);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers/:id
     * Get supplier by ID
     */
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const supplier = await this.supplierService.getSupplierById(id);
            const response = response_dto_1.SupplierResponseDto.fromEntity(supplier);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers/:id/details
     * Get supplier with relations (purchase orders, payments)
     */
    getDetails = async (req, res, next) => {
        try {
            const { id } = req.params;
            const supplier = await this.supplierService.getSupplierById(id);
            const response = response_dto_1.SupplierResponseDto.fromEntity(supplier);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * PUT /api/suppliers/:id
     * Update supplier
     */
    update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = supplier_dto_1.updateSupplierSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const supplier = await this.supplierService.updateSupplier(id, validation.data);
            const response = response_dto_1.SupplierResponseDto.fromEntity(supplier);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تحديث المورد بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * DELETE /api/suppliers/:id
     * Delete supplier (soft delete)
     */
    delete = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.supplierService.deleteSupplier(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم حذف المورد بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/suppliers/:id/activate
     * Activate supplier
     */
    activate = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.supplierService.activateSupplier(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم تفعيل المورد بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/suppliers/:id/deactivate
     * Deactivate supplier
     */
    deactivate = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.supplierService.deactivateSupplier(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم تعطيل المورد بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/suppliers/:id/restore
     * Restore soft-deleted supplier
     */
    restore = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.supplierService.restoreSupplier(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم استرجاع المورد بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/suppliers/:id/balance
     * Get supplier balance
     */
    getBalance = async (req, res, next) => {
        try {
            const { id } = req.params;
            const balance = await this.supplierService.getSupplierBalance(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success({ balance }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/suppliers/:id/payment
     * Record a payment to supplier
     */
    recordPayment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = supplier_dto_1.balanceOperationSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const supplier = await this.supplierService.recordPayment(id, validation.data.amount);
            const response = response_dto_1.SupplierResponseDto.fromEntity(supplier);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تسجيل الدفعة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/suppliers/:id/purchase
     * Record a purchase from supplier
     */
    recordPurchase = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = supplier_dto_1.balanceOperationSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const supplier = await this.supplierService.recordPurchase(id, validation.data.amount);
            const response = response_dto_1.SupplierResponseDto.fromEntity(supplier);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تسجيل المشتريات بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Helper: Handle service errors and convert to HTTP exceptions
     */
    handleError(error, next) {
        if (error instanceof service_1.SupplierNotFoundError) {
            next(new exceptions_1.NotFoundException(error.message));
        }
        else if (error instanceof service_1.DuplicateSupplierError) {
            next(new exceptions_1.ConflictException(error.message));
        }
        else if (error instanceof service_1.InvalidBalanceError) {
            next(new exceptions_1.ValidationException([{ field: 'amount', message: error.message }]));
        }
        else {
            next(error);
        }
    }
}
exports.SupplierController = SupplierController;
//# sourceMappingURL=SupplierController.js.map