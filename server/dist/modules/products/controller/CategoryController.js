"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryController = void 0;
const category_dto_1 = require("../dto/category.dto");
const response_dto_1 = require("../dto/response.dto");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
const service_1 = require("../service");
/**
 * Category Controller
 * Single Responsibility: Handles HTTP requests for product category management
 */
class CategoryController {
    categoryService;
    constructor(categoryService) {
        this.categoryService = categoryService;
    }
    /**
     * POST /api/products/categories
     * Create a new product category
     */
    create = async (req, res, next) => {
        try {
            const validation = category_dto_1.createCategorySchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const category = await this.categoryService.createCategory(validation.data);
            const response = response_dto_1.CategoryResponseDto.fromEntity(category);
            res.status(config_1.HTTP_STATUS.CREATED).json(dto_1.ResponseDto.success(response, 'تم إنشاء الفئة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/categories
     * Get all product categories with pagination
     */
    getAll = async (req, res, next) => {
        try {
            const validation = category_dto_1.categoryQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { categories, total, pagination } = await this.categoryService.getAllCategories(validation.data);
            const response = response_dto_1.CategoryResponseDto.fromEntities(categories);
            const paginationMeta = (0, dto_1.calculatePaginationMeta)(pagination.page, pagination.limit, total);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.paginated(response, paginationMeta));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/categories/:id
     * Get category by ID
     */
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const category = await this.categoryService.getCategoryById(id);
            const response = response_dto_1.CategoryResponseDto.fromEntity(category);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/categories/:id/products
     * Get all products in a category
     */
    getProducts = async (req, res, next) => {
        try {
            const { id } = req.params;
            const result = await this.categoryService.getCategoryWithProducts(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(result));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/products/categories/tree
     * Get category hierarchical tree structure
     */
    getTree = async (req, res, next) => {
        try {
            const tree = await this.categoryService.getCategoryTree();
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(tree));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * PUT /api/products/categories/:id
     * Update product category
     */
    update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = category_dto_1.updateCategorySchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const category = await this.categoryService.updateCategory(id, validation.data);
            const response = response_dto_1.CategoryResponseDto.fromEntity(category);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تحديث الفئة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * DELETE /api/products/categories/:id
     * Delete product category (soft delete)
     */
    delete = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.categoryService.deleteCategory(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم حذف الفئة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/products/categories/:id/restore
     * Restore soft-deleted product category
     */
    restore = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.categoryService.restoreCategory(id);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم استرجاع الفئة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Helper: Handle service errors and convert to HTTP exceptions
     */
    handleError(error, next) {
        if (error instanceof service_1.CategoryNotFoundError) {
            next(new exceptions_1.NotFoundException(error.message));
        }
        else if (error instanceof service_1.DuplicateCategoryError) {
            next(new exceptions_1.ConflictException(error.message));
        }
        else if (error instanceof service_1.CircularReferenceError) {
            next(new exceptions_1.ValidationException([
                { field: 'parentId', message: error.message },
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
exports.CategoryController = CategoryController;
//# sourceMappingURL=CategoryController.js.map