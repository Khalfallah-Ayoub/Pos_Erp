/**
 * Category Entity Interface
 */
export interface ICategory {
    id: string;
    name: string;
    description: string | null;
    parentId: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
/**
 * Category with Relations
 */
export interface ICategoryWithRelations extends ICategory {
    parent?: ICategory | null;
    children?: ICategory[];
    products?: any[];
}
/**
 * Category Tree Structure (Hierarchical)
 */
export interface ICategoryTree extends ICategory {
    children?: ICategoryTree[];
}
/**
 * Data to create category
 */
export interface ICreateCategoryData {
    name: string;
    description?: string | null;
    parentId?: string | null;
}
/**
 * Data to update category
 */
export interface IUpdateCategoryData {
    name?: string;
    description?: string | null;
    parentId?: string | null;
}
/**
 * Category query options
 */
export interface ICategoryQueryOptions {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
    sortBy?: 'name' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
}
//# sourceMappingURL=ICategory.d.ts.map