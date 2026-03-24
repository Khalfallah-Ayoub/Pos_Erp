import {
  ICategoryService,
  ICategoryRepository,
  ICategory,
  ICreateCategoryData,
  IUpdateCategoryData,
  ICategoryTree,
  ICategoryQueryOptions,
} from '../interfaces';

/**
 * Custom Error Classes for Category Operations
 */
export class CategoryNotFoundError extends Error {
  constructor(id: string) {
    super(`الفئة برقم ${id} غير موجودة`);
    this.name = 'CategoryNotFoundError';
  }
}

export class DuplicateCategoryError extends Error {
  constructor(name: string) {
    super(`فئة بنفس الاسم "${name}" موجودة بالفعل`);
    this.name = 'DuplicateCategoryError';
  }
}

export class CircularReferenceError extends Error {
  constructor(categoryId: string, parentId: string) {
    super(`لا يمكن تعيين الفئة ${categoryId} كفئة فرعية لنفسها أو أحد فئاتها`);
    this.name = 'CircularReferenceError';
  }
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
export class CategoryService implements ICategoryService {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  /**
   * Create a new category
   * Validates name uniqueness and parent category exists
   */
  async createCategory(data: ICreateCategoryData): Promise<ICategory> {
    // Check for duplicate name
    const existingByName = await this.categoryRepository.findByName(data.name);
    if (existingByName) {
      throw new DuplicateCategoryError(data.name);
    }

    // Validate parent category exists if provided
    if (data.parentId) {
      const parent = await this.categoryRepository.findById(data.parentId);
      if (!parent) {
        throw new CategoryNotFoundError(data.parentId);
      }
    }

    return this.categoryRepository.create({
      name: data.name,
      description: data.description || null,
      parentId: data.parentId || null,
    });
  }

  /**
   * Update an existing category
   * Smart duplicate checking: only check if name actually changed
   * Prevents circular references
   */
  async updateCategory(id: string, data: IUpdateCategoryData): Promise<ICategory> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new CategoryNotFoundError(id);
    }

    // Check for duplicate name if updating name
    if (data.name && data.name !== category.name) {
      const existingByName = await this.categoryRepository.findByName(data.name);
      if (existingByName && existingByName.id !== id) {
        throw new DuplicateCategoryError(data.name);
      }
    }

    // Prevent circular reference if updating parent
    if (data.parentId !== undefined && data.parentId !== category.parentId) {
      await this.preventCircularReference(id, data.parentId);

      // Validate parent exists if provided
      if (data.parentId) {
        const parent = await this.categoryRepository.findById(data.parentId);
        if (!parent) {
          throw new CategoryNotFoundError(data.parentId);
        }
      }
    }

    return this.categoryRepository.update(id, data);
  }

  /**
   * Soft delete a category
   */
  async deleteCategory(id: string): Promise<void> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new CategoryNotFoundError(id);
    }

    await this.categoryRepository.softDelete(id);
  }

  /**
   * Restore a soft-deleted category
   */
  async restoreCategory(id: string): Promise<void> {
    await this.categoryRepository.restore(id);
  }

  /**
   * Get category by ID
   */
  async getCategoryById(id: string): Promise<ICategory> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new CategoryNotFoundError(id);
    }
    return category;
  }

  /**
   * Get all categories with pagination
   */
  async getAllCategories(options?: ICategoryQueryOptions): Promise<{
    categories: ICategory[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;

    const { categories, total } = await this.categoryRepository.findAll({
      page,
      limit,
      search: options?.search,
      isActive: options?.isActive,
      sortBy: options?.sortBy,
      sortOrder: options?.sortOrder,
    });

    return {
      categories,
      total,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get hierarchical category tree
   */
  async getCategoryTree(): Promise<ICategoryTree[]> {
    return this.categoryRepository.getTree();
  }

  /**
   * Get category with its products
   */
  async getCategoryWithProducts(id: string): Promise<ICategory | null> {
    return this.categoryRepository.getWithProducts(id);
  }

  /**
   * Search categories by name
   */
  async searchCategories(query: string): Promise<ICategory[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return this.categoryRepository.search(query.trim());
  }

  /**
   * Validate category exists
   */
  async validateCategoryExists(id: string): Promise<void> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new CategoryNotFoundError(id);
    }
  }

  /**
   * Validate category exists and is not soft-deleted
   */
  async validateCategoryNotDeleted(id: string): Promise<void> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new CategoryNotFoundError(id);
    }

    if (category.deletedAt) {
      throw new CategoryNotFoundError(id);
    }
  }

  /**
   * Prevent circular references in category hierarchy
   * Walks up the parent chain to check for cycles
   */
  async preventCircularReference(id: string, parentId: string | null | undefined): Promise<void> {
    // If no parentId, no circular reference possible
    if (!parentId) {
      return;
    }

    // If trying to set category as its own parent
    if (parentId === id) {
      throw new CircularReferenceError(id, parentId);
    }

    // Walk up the parent chain
    let currentParentId: string | null = parentId;
    const visited = new Set<string>();

    while (currentParentId) {
      // Detect circular reference
      if (visited.has(currentParentId)) {
        throw new CircularReferenceError(id, parentId);
      }

      // Check if any parent in chain equals the category being updated
      if (currentParentId === id) {
        throw new CircularReferenceError(id, parentId);
      }

      visited.add(currentParentId);

      // Get the parent's parent
      const parent = await this.categoryRepository.getParent(currentParentId);
      currentParentId = parent?.parentId || null;
    }
  }
}
