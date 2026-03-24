"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryController = void 0;
const inventory_dto_1 = require("../dto/inventory.dto");
const response_dto_1 = require("../dto/response.dto");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
const service_1 = require("../service");
/**
 * Inventory Controller
 * Single Responsibility: Handles HTTP requests for inventory/stock management
 */
class InventoryController {
    inventoryService;
    productService;
    constructor(inventoryService, productService) {
        this.inventoryService = inventoryService;
        this.productService = productService;
    }
    /**
     * POST /api/products/:id/inventory/add
     * Add stock to a product
     */
    addStock = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = inventory_dto_1.inventoryOperationSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            if (validation.data.quantity <= 0) {
                throw new exceptions_1.ValidationException([
                    { field: 'quantity', message: 'Quantity must be greater than 0' },
                ]);
            }
            const movement = await this.inventoryService.addStock(id, validation.data.quantity, validation.data.reason, validation.data.reference);
            const response = response_dto_1.StockMovementResponseDto.fromEntity(movement);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم إضافة المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/products/:id/inventory/remove
     * Remove stock from a product
     */
    removeStock = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = inventory_dto_1.inventoryOperationSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            if (validation.data.quantity <= 0) {
                throw new exceptions_1.ValidationException([
                    { field: 'quantity', message: 'Quantity must be greater than 0' },
                ]);
            }
            const movement = await this.inventoryService.removeStock(id, validation.data.quantity, validation.data.reason, validation.data.reference);
            const response = response_dto_1.StockMovementResponseDto.fromEntity(movement);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم إزالة المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/products/:id/inventory/adjust
     * Adjust stock (add or subtract)
     */
    adjustStock = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = inventory_dto_1.inventoryOperationSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const movement = await this.inventoryService.adjustStock(id, validation.data.quantity, validation.data.reason);
            const response = response_dto_1.StockMovementResponseDto.fromEntity(movement);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تعديل المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/products/inventory/transfer
     * Transfer stock between products
     */
    transfer = async (req, res, next) => {
        try {
            const validation = inventory_dto_1.transferStockSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            if (validation.data.quantity <= 0) {
                throw new exceptions_1.ValidationException([
                    { field: 'quantity', message: 'Quantity must be greater than 0' },
                ]);
            }
            const result = await this.inventoryService.transferStock(validation.data.fromProductId, validation.data.toProductId, validation.data.quantity, validation.data.reason);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(result, 'تم نقل المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/:id/inventory/balance
     * Get current stock balance for a product
     */
    getBalance = async (req, res, next) => {
        try {
            const { id } = req.params;
            const balance = await this.inventoryService.getCurrentBalance(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(balance));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/:id/movements
     * Get stock movements for a product with pagination
     */
    getMovements = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = inventory_dto_1.stockMovementQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { movements, total, pagination } = await this.inventoryService.getMovements(id, validation.data.page, validation.data.limit);
            const response = response_dto_1.StockMovementResponseDto.fromEntities(movements);
            const paginationMeta = (0, dto_1.calculatePaginationMeta)(pagination.page, pagination.limit, total);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.paginated(response, paginationMeta));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/:id/movements/by-type
     * Get stock movements filtered by type
     */
    getMovementsByType = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { type } = req.query;
            if (!type || typeof type !== 'string') {
                throw new exceptions_1.ValidationException([
                    { field: 'type', message: 'Movement type is required' },
                ]);
            }
            const movements = await this.inventoryService.getMovementsByType(id, type);
            const response = response_dto_1.StockMovementResponseDto.fromEntities(movements);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/inventory/low-stock
     * Get all products with stock below reorder level
     */
    getLowStock = async (req, res, next) => {
        try {
            const validation = inventory_dto_1.stockMovementQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const products = await this.productService.getLowStockProducts();
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response_dto_1.ProductResponseDto.fromEntities(products)));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/inventory/summary
     * Get inventory summary statistics
     */
    getSummary = async (req, res, next) => {
        try {
            const summary = await this.inventoryService.getInventorySummary();
            const response = response_dto_1.InventorySummaryResponseDto.fromEntity(summary);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/inventory/report
     * Get comprehensive inventory report
     */
    getReport = async (req, res, next) => {
        try {
            const report = await this.inventoryService.getInventoryReport();
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(report));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Helper: Handle service errors and convert to HTTP exceptions
     */
    handleError(error, next) {
        if (error instanceof service_1.ProductNotFoundError) {
            next(new exceptions_1.NotFoundException(error.message));
        }
        else if (error instanceof service_1.InsufficientStockError) {
            next(new exceptions_1.ValidationException([
                { field: 'quantity', message: error.message },
            ]));
        }
        else if (error instanceof service_1.InvalidQuantityError) {
            next(new exceptions_1.ValidationException([
                { field: 'quantity', message: error.message },
            ]));
        }
        else if (error instanceof exceptions_1.ValidationException) {
            next(error);
        }
        else {
            next(error);
        }
    }
}
exports.InventoryController = InventoryController;
//# sourceMappingURL=InventoryController.js.map