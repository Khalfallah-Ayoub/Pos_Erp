import { Request, Response, NextFunction } from 'express';
import { ICategoryService } from '../interfaces';
import {
  createCategorySchema,
  updateCategorySchema,
  categoryQuerySchema,
} from '../dto/category.dto';
import { CategoryResponseDto } from '../dto/response.dto';
import { ResponseDto, calculatePaginationMeta } from '../../../shared/dto';
import {
  ValidationException,
  NotFoundException,
  ConflictException,
} from '../../../shared/exceptions';
import { HTTP_STATUS } from '../../../config';
import {
  CategoryNotFoundError,
  DuplicateCategoryError,
  CircularReferenceError,
} from '../service';

/**
 * Category Controller
 * Single Responsibility: Handles HTTP requests for product category management
 */
export class CategoryController {
  constructor(private readonly categoryService: ICategoryService) {}

  /**
   * POST /api/products/categories
   * Create a new product category
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = createCategorySchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const category = await this.categoryService.createCategory(validation.data);

      const response = CategoryResponseDto.fromEntity(category);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'تم إنشاء الفئة بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/categories
   * Get all product categories with pagination
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = categoryQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { categories, total, pagination } = await this.categoryService.getAllCategories(
        validation.data
      );

      const response = CategoryResponseDto.fromEntities(categories);
      const paginationMeta = calculatePaginationMeta(pagination.page, pagination.limit, total);

      res.status(HTTP_STATUS.OK).json(ResponseDto.paginated(response, paginationMeta));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/categories/:id
   * Get category by ID
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const category = await this.categoryService.getCategoryById(id);

      const response = CategoryResponseDto.fromEntity(category);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/categories/:id/products
   * Get all products in a category
   */
  getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const result = await this.categoryService.getCategoryWithProducts(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(result));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/categories/tree
   * Get category hierarchical tree structure
   */
  getTree = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tree = await this.categoryService.getCategoryTree();

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(tree));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * PUT /api/products/categories/:id
   * Update product category
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = updateCategorySchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const category = await this.categoryService.updateCategory(id, validation.data);

      const response = CategoryResponseDto.fromEntity(category);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تحديث الفئة بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * DELETE /api/products/categories/:id
   * Delete product category (soft delete)
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.categoryService.deleteCategory(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم حذف الفئة بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/products/categories/:id/restore
   * Restore soft-deleted product category
   */
  restore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.categoryService.restoreCategory(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم استرجاع الفئة بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Helper: Handle service errors and convert to HTTP exceptions
   */
  private handleError(error: unknown, next: NextFunction): void {
    if (error instanceof CategoryNotFoundError) {
      next(new NotFoundException(error.message));
    } else if (error instanceof DuplicateCategoryError) {
      next(new ConflictException(error.message));
    } else if (error instanceof CircularReferenceError) {
      next(
        new ValidationException([
          { field: 'parentId', message: error.message },
        ])
      );
    } else if (error instanceof ValidationException) {
      next(error);
    } else {
      next(error);
    }
  }
}
