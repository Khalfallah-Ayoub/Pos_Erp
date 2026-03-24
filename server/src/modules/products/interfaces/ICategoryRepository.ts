import { ICategory, ICreateCategoryData, IUpdateCategoryData, ICategoryTree, ICategoryQueryOptions } from './ICategory';

/**
 * Category Repository Contract
 */
export interface ICategoryRepository {
  // CRUD
  findById(id: string): Promise<ICategory | null>;
  findByName(name: string): Promise<ICategory | null>;
  create(data: ICreateCategoryData): Promise<ICategory>;
  update(id: string, data: IUpdateCategoryData): Promise<ICategory>;
  softDelete(id: string): Promise<void>;
  restore(id: string): Promise<void>;

  // Hierarchy
  getTree(): Promise<ICategoryTree[]>;
  getWithProducts(id: string): Promise<ICategory | null>;
  getParent(id: string): Promise<ICategory | null>;
  getChildren(id: string): Promise<ICategory[]>;

  // Queries
  findAll(options?: ICategoryQueryOptions): Promise<{ categories: ICategory[]; total: number }>;
  search(query: string): Promise<ICategory[]>;
}
