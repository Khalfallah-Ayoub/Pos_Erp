import { ICategory, ICreateCategoryData, IUpdateCategoryData, ICategoryTree, ICategoryQueryOptions } from './ICategory';
/**
 * Category Service Contract
 */
export interface ICategoryService {
    createCategory(data: ICreateCategoryData): Promise<ICategory>;
    updateCategory(id: string, data: IUpdateCategoryData): Promise<ICategory>;
    deleteCategory(id: string): Promise<void>;
    restoreCategory(id: string): Promise<void>;
    getCategoryById(id: string): Promise<ICategory>;
    getAllCategories(options?: ICategoryQueryOptions): Promise<{
        categories: ICategory[];
        total: number;
        pagination: any;
    }>;
    getCategoryTree(): Promise<ICategoryTree[]>;
    getCategoryWithProducts(id: string): Promise<ICategory | null>;
    searchCategories(query: string): Promise<ICategory[]>;
    validateCategoryExists(id: string): Promise<void>;
    validateCategoryNotDeleted(id: string): Promise<void>;
    preventCircularReference(id: string, parentId: string | null | undefined): Promise<void>;
}
//# sourceMappingURL=ICategoryService.d.ts.map