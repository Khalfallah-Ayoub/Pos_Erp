import { PrismaClient } from '@prisma/client';
import { ICategoryRepository, ICategory, ICreateCategoryData, IUpdateCategoryData, ICategoryTree, ICategoryQueryOptions } from '../interfaces';
/**
 * Category Repository
 * Repository Pattern: Handles all database operations for Category entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements ICategoryRepository interface
 */
export declare class CategoryRepository implements ICategoryRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    findById(id: string): Promise<ICategory | null>;
    findByName(name: string): Promise<ICategory | null>;
    create(data: ICreateCategoryData): Promise<ICategory>;
    update(id: string, data: IUpdateCategoryData): Promise<ICategory>;
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<void>;
    getTree(): Promise<ICategoryTree[]>;
    getWithProducts(id: string): Promise<ICategory | null>;
    getParent(id: string): Promise<ICategory | null>;
    getChildren(id: string): Promise<ICategory[]>;
    findAll(options?: ICategoryQueryOptions): Promise<{
        categories: ICategory[];
        total: number;
    }>;
    search(query: string): Promise<ICategory[]>;
}
//# sourceMappingURL=CategoryRepository.d.ts.map