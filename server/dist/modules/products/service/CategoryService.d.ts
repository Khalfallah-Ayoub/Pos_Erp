import { ICategoryService, ICategoryRepository, ICategory, ICreateCategoryData, IUpdateCategoryData, ICategoryTree, ICategoryQueryOptions } from '../interfaces';
/**
 * Custom Error Classes for Category Operations
 */
export declare class CategoryNotFoundError extends Error {
    constructor(id: string);
}
export declare class DuplicateCategoryError extends Error {
    constructor(name: string);
}
export declare class CircularReferenceError extends Error {
    constructor(categoryId: string, parentId: string);
}
/**
 * Category Service Implementation
 *
 * Design Patterns Applied:
 * - Repository Pattern: Data access abstraction via ICategoryRepository
 * - Service Layer Pattern: Business logic encapsulation
 * - Hierarchical structure support for category trees
 *
 * SOLID Principles Applied:
 * - Single Responsibility: Only handles category business logic
 * - Open/Closed: Extensible via interface, closed for modification
 * - Dependency Inversion: Depends on ICategoryRepository abstraction
 */
export declare class CategoryService implements ICategoryService {
    private readonly categoryRepository;
    constructor(categoryRepository: ICategoryRepository);
    /**
     * Create a new category
     * Validates name uniqueness and parent category exists
     */
    createCategory(data: ICreateCategoryData): Promise<ICategory>;
    /**
     * Update an existing category
     * Smart duplicate checking: only check if name actually changed
     * Prevents circular references
     */
    updateCategory(id: string, data: IUpdateCategoryData): Promise<ICategory>;
    /**
     * Soft delete a category
     */
    deleteCategory(id: string): Promise<void>;
    /**
     * Restore a soft-deleted category
     */
    restoreCategory(id: string): Promise<void>;
    /**
     * Get category by ID
     */
    getCategoryById(id: string): Promise<ICategory>;
    /**
     * Get all categories with pagination
     */
    getAllCategories(options?: ICategoryQueryOptions): Promise<{
        categories: ICategory[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    /**
     * Get hierarchical category tree
     */
    getCategoryTree(): Promise<ICategoryTree[]>;
    /**
     * Get category with its products
     */
    getCategoryWithProducts(id: string): Promise<ICategory | null>;
    /**
     * Search categories by name
     */
    searchCategories(query: string): Promise<ICategory[]>;
    /**
     * Validate category exists
     */
    validateCategoryExists(id: string): Promise<void>;
    /**
     * Validate category exists and is not soft-deleted
     */
    validateCategoryNotDeleted(id: string): Promise<void>;
    /**
     * Prevent circular references in category hierarchy
     * Walks up the parent chain to check for cycles
     */
    preventCircularReference(id: string, parentId: string | null | undefined): Promise<void>;
}
//# sourceMappingURL=CategoryService.d.ts.map