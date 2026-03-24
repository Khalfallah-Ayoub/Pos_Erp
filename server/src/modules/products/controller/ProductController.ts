import { Request, Response, NextFunction } from 'express';
import { IProductService } from '../interfaces';
import {
  createProductSchema,
  updateProductSchema,
  updatePriceSchema,
  updateReorderLevelSchema,
  productQuerySchema,
} from '../dto/product.dto';
import { ProductResponseDto } from '../dto/response.dto';
import { ResponseDto, calculatePaginationMeta } from '../../../shared/dto';
import {
  ValidationException,
  NotFoundException,
  ConflictException,
  UnprocessableEntityException,
} from '../../../shared/exceptions';
import { HTTP_STATUS } from '../../../config';
import {
  ProductNotFoundError,
  DuplicateProductError,
  InvalidPriceError,
  CategoryNotFoundError,
  InvalidStockError,
} from '../service';

/**
 * Product Controller
 * Single Responsibility: Handles HTTP requests for product management
 */
export class ProductController {
  constructor(private readonly productService: IProductService) {}

  /**
   * POST /api/products
   * Create a new product
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = createProductSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = validation.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        // Check if any error is a business logic validation (price validation)
        const isBusinessValidationError = errors.some(
          (err) =>
            err.message.includes('سعر البيع') ||
            err.message.includes('سعر الجملة') ||
            err.message.includes('selling') ||
            err.message.includes('wholesale')
        );

        if (isBusinessValidationError) {
          throw new UnprocessableEntityException(errors);
        } else {
          throw new ValidationException(errors);
        }
      }

      const product = await this.productService.createProduct(validation.data);

      const response = ProductResponseDto.fromEntity(product);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'تم إنشاء المنتج بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products
   * Get all products with pagination
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = productQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { products, total, pagination } = await this.productService.getAllProducts(
        validation.data
      );

      const response = ProductResponseDto.fromEntities(products);
      const paginationMeta = calculatePaginationMeta(pagination.page, pagination.limit, total);

      res.status(HTTP_STATUS.OK).json(ResponseDto.paginated(response, paginationMeta));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/:id
   * Get product by ID
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const product = await this.productService.getProductById(id);

      const response = ProductResponseDto.fromEntity(product);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/code/:code
   * Get product by code
   */
  getByCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { code } = req.params;

      if (!code || typeof code !== 'string') {
        throw new ValidationException([{ field: 'code', message: 'Product code is required' }]);
      }

      const product = await this.productService.getProductByCode(code);

      if (!product) {
        throw new ProductNotFoundError(`Product with code ${code} not found`);
      }

      const response = ProductResponseDto.fromEntity(product);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/barcode/:barcode
   * Get product by barcode
   */
  getByBarcode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { barcode } = req.params;

      if (!barcode || typeof barcode !== 'string') {
        throw new ValidationException([{ field: 'barcode', message: 'Product barcode is required' }]);
      }

      const product = await this.productService.getProductByBarcode(barcode);

      if (!product) {
        throw new ProductNotFoundError(`Product with barcode ${barcode} not found`);
      }

      const response = ProductResponseDto.fromEntity(product);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };


  /**
   * PUT /api/products/:id
   * Update product
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = updateProductSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const product = await this.productService.updateProduct(id, validation.data);

      const response = ProductResponseDto.fromEntity(product);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تحديث المنتج بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/products/:id/price-update
   * Update product price (creates history record)
   */
  updatePrice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = updatePriceSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const product = await this.productService.updatePrice(
        id,
        validation.data.costPrice,
        validation.data.sellingPrice
      );

      const response = ProductResponseDto.fromEntity(product);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم تحديث سعر المنتج بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * PUT /api/products/:id/reorder-level
   * Update product reorder level
   */
  updateReorderLevel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const validation = updateReorderLevelSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const product = await this.productService.updateReorderLevel(id, validation.data.minStock, validation.data.maxStock);

      const response = ProductResponseDto.fromEntity(product);
      res
        .status(HTTP_STATUS.OK)
        .json(ResponseDto.success(response, 'تم تحديث مستوى إعادة الطلب بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * DELETE /api/products/:id
   * Delete product (soft delete)
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.productService.deleteProduct(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم حذف المنتج بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/products/:id/restore
   * Restore soft-deleted product
   */
  restore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.productService.restoreProduct(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم استرجاع المنتج بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/search
   * Search products by name, code, or barcode
   */
  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query.q as string;
      if (!query) {
        throw new ValidationException([{ field: 'q', message: 'Search query is required' }]);
      }

      const products = await this.productService.searchProducts(query);

      const response = ProductResponseDto.fromEntities(products);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/products/:id/price-history
   * Get price history for a product
   */
  getPriceHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const history = await this.productService.getPriceHistory(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(history));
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
    } else if (error instanceof DuplicateProductError) {
      next(new ConflictException(error.message));
    } else if (error instanceof InvalidPriceError) {
      next(
        new UnprocessableEntityException([
          { field: 'price', message: error.message },
        ])
      );
    } else if (error instanceof CategoryNotFoundError) {
      next(new NotFoundException(error.message));
    } else if (error instanceof InvalidStockError) {
      next(
        new ValidationException([
          { field: 'stock', message: error.message },
        ])
      );
    } else if (error instanceof UnprocessableEntityException) {
      next(error);
    } else if (error instanceof ValidationException) {
      next(error);
    } else {
      next(error);
    }
  }
}
