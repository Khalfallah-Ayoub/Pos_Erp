import { ICategory, ICreateCategoryData, IUpdateCategoryData, ICategoryTree, ICategoryQueryOptions } from './ICategory';

/**
 * Category Service Contract
 */
export interface ICategoryService {
  // CRUD
  createCategory(data: ICreateCategoryData): Promise<ICategory>;
  updateCategory(id: string, data: IUpdateCategoryData): Promise<ICategory>;
  deleteCategory(id: string): Promise<void>;
  restoreCategory(id: string): Promise<void>;

  // Fetch
  getCategoryById(id: string): Promise<ICategory>;
  getAllCategories(options?: ICategoryQueryOptions): Promise<{ categories: ICategory[]; total: number; pagination: any }>;
  getCategoryTree(): Promise<ICategoryTree[]>;
  getCategoryWithProducts(id: string): Promise<ICategory | null>;

  // Queries
  searchCategories(query: string): Promise<ICategory[]>;

  // Validation
  validateCategoryExists(id: string): Promise<void>;
  validateCategoryNotDeleted(id: string): Promise<void>;
  preventCircularReference(id: string, parentId: string | null | undefined): Promise<void>;
}
