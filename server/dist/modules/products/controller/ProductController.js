"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
const product_dto_1 = require("../dto/product.dto");
const response_dto_1 = require("../dto/response.dto");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
const service_1 = require("../service");
/**
 * Product Controller
 * Single Responsibility: Handles HTTP requests for product management
 */
class ProductController {
    productService;
    constructor(productService) {
        this.productService = productService;
    }
    /**
     * POST /api/products
     * Create a new product
     */
    create = async (req, res, next) => {
        try {
            const validation = product_dto_1.createProductSchema.safeParse(req.body);
            if (!validation.success) {
                const errors = validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                }));
                // Check if any error is a business logic validation (price validation)
                const isBusinessValidationError = errors.some((err) => err.message.includes('سعر البيع') ||
                    err.message.includes('سعر الجملة') ||
                    err.message.includes('selling') ||
                    err.message.includes('wholesale'));
                if (isBusinessValidationError) {
                    throw new exceptions_1.UnprocessableEntityException(errors);
                }
                else {
                    throw new exceptions_1.ValidationException(errors);
                }
            }
            const product = await this.productService.createProduct(validation.data);
            const response = response_dto_1.ProductResponseDto.fromEntity(product);
            res.status(config_1.HTTP_STATUS.CREATED).json(dto_1.ResponseDto.success(response, 'تم إنشاء المنتج بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products
     * Get all products with pagination
     */
    getAll = async (req, res, next) => {
        try {
            const validation = product_dto_1.productQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { products, total, pagination } = await this.productService.getAllProducts(validation.data);
            const response = response_dto_1.ProductResponseDto.fromEntities(products);
            const paginationMeta = (0, dto_1.calculatePaginationMeta)(pagination.page, pagination.limit, total);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.paginated(response, paginationMeta));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/:id
     * Get product by ID
     */
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const product = await this.productService.getProductById(id);
            const response = response_dto_1.ProductResponseDto.fromEntity(product);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/code/:code
     * Get product by code
     */
    getByCode = async (req, res, next) => {
        try {
            const { code } = req.params;
            if (!code || typeof code !== 'string') {
                throw new exceptions_1.ValidationException([{ field: 'code', message: 'Product code is required' }]);
            }
            const product = await this.productService.getProductByCode(code);
            if (!product) {
                throw new service_1.ProductNotFoundError(`Product with code ${code} not found`);
            }
            const response = response_dto_1.ProductResponseDto.fromEntity(product);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/barcode/:barcode
     * Get product by barcode
     */
    getByBarcode = async (req, res, next) => {
        try {
            const { barcode } = req.params;
            if (!barcode || typeof barcode !== 'string') {
                throw new exceptions_1.ValidationException([{ field: 'barcode', message: 'Product barcode is required' }]);
            }
            const product = await this.productService.getProductByBarcode(barcode);
            if (!product) {
                throw new service_1.ProductNotFoundError(`Product with barcode ${barcode} not found`);
            }
            const response = response_dto_1.ProductResponseDto.fromEntity(product);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * PUT /api/products/:id
     * Update product
     */
    update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = product_dto_1.updateProductSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const product = await this.productService.updateProduct(id, validation.data);
            const response = response_dto_1.ProductResponseDto.fromEntity(product);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تحديث المنتج بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/products/:id/price-update
     * Update product price (creates history record)
     */
    updatePrice = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = product_dto_1.updatePriceSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const product = await this.productService.updatePrice(id, validation.data.costPrice, validation.data.sellingPrice);
            const response = response_dto_1.ProductResponseDto.fromEntity(product);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تحديث سعر المنتج بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * PUT /api/products/:id/reorder-level
     * Update product reorder level
     */
    updateReorderLevel = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = product_dto_1.updateReorderLevelSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const product = await this.productService.updateReorderLevel(id, validation.data.minStock, validation.data.maxStock);
            const response = response_dto_1.ProductResponseDto.fromEntity(product);
            res
                .status(config_1.HTTP_STATUS.OK)
                .json(dto_1.ResponseDto.success(response, 'تم تحديث مستوى إعادة الطلب بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * DELETE /api/products/:id
     * Delete product (soft delete)
     */
    delete = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.productService.deleteProduct(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم حذف المنتج بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/products/:id/restore
     * Restore soft-deleted product
     */
    restore = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.productService.restoreProduct(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم استرجاع المنتج بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/search
     * Search products by name, code, or barcode
     */
    search = async (req, res, next) => {
        try {
            const query = req.query.q;
            if (!query) {
                throw new exceptions_1.ValidationException([{ field: 'q', message: 'Search query is required' }]);
            }
            const products = await this.productService.searchProducts(query);
            const response = response_dto_1.ProductResponseDto.fromEntities(products);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/:id/price-history
     * Get price history for a product
     */
    getPriceHistory = async (req, res, next) => {
        try {
            const { id } = req.params;
            const history = await this.productService.getPriceHistory(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(history));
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
        else if (error instanceof service_1.DuplicateProductError) {
            next(new exceptions_1.ConflictException(error.message));
        }
        else if (error instanceof service_1.InvalidPriceError) {
            next(new exceptions_1.UnprocessableEntityException([
                { field: 'price', message: error.message },
            ]));
        }
        else if (error instanceof service_1.CategoryNotFoundError) {
            next(new exceptions_1.NotFoundException(error.message));
        }
        else if (error instanceof service_1.InvalidStockError) {
            next(new exceptions_1.ValidationException([
                { field: 'stock', message: error.message },
            ]));
        }
        else if (error instanceof exceptions_1.UnprocessableEntityException) {
            next(error);
        }
        else if (error instanceof exceptions_1.ValidationException) {
            next(error);
        }
        else {
            next(error);
        }
    }
}
exports.ProductController = ProductController;
//# sourceMappingURL=ProductController.js.map