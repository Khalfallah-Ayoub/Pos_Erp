import { PrismaClient, Prisma } from '@prisma/client';
import {
  ICategoryRepository,
  ICategory,
  ICreateCategoryData,
  IUpdateCategoryData,
  ICategoryTree,
  ICategoryQueryOptions,
} from '../interfaces';

/**
 * Category Repository
 * Repository Pattern: Handles all database operations for Category entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements ICategoryRepository interface
 */
export class CategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<ICategory | null> {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });
    return category as ICategory | null;
  }

  async findByName(name: string): Promise<ICategory | null> {
    const category = await this.prisma.category.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
        deletedAt: null,
      },
    });
    return category as ICategory | null;
  }

  async create(data: ICreateCategoryData): Promise<ICategory> {
    const category = await this.prisma.category.create({
      data: {
        name: data.name,
        description: data.description || null,
        parentId: data.parentId || null,
      },
    });
    return category as ICategory;
  }

  async update(id: string, data: IUpdateCategoryData): Promise<ICategory> {
    const category = await this.prisma.category.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.parentId !== undefined && { parentId: data.parentId }),
      },
    });
    return category as ICategory;
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.category.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async restore(id: string): Promise<void> {
    await this.prisma.category.update({
      where: { id },
      data: {
        deletedAt: null,
      },
    });
  }

  async getTree(): Promise<ICategoryTree[]> {
    const categories = await this.prisma.category.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
    });

    // Build tree structure: categories without parent are roots
    const categoryMap = new Map<string, ICategoryTree>();
    const roots: ICategoryTree[] = [];

    // First pass: create all nodes
    for (const category of categories) {
      const treeNode: ICategoryTree = {
        ...category,
        children: [],
      };
      categoryMap.set(category.id, treeNode);
    }

    // Second pass: build parent-child relationships
    for (const category of categories) {
      const treeNode = categoryMap.get(category.id)!;

      if (category.parentId) {
        const parent = categoryMap.get(category.parentId);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(treeNode);
        }
      } else {
        roots.push(treeNode);
      }
    }

    return roots;
  }

  async getWithProducts(id: string): Promise<ICategory | null> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        products: {
          where: { deletedAt: null },
        },
        _count: {
          select: {
            products: {
              where: { deletedAt: null },
            },
          },
        },
      },
    });

    if (!category) return null;

    return {
      ...category,
      products: category.products,
    } as any;
  }

  async getParent(id: string): Promise<ICategory | null> {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category || !category.parentId) return null;

    const parent = await this.prisma.category.findUnique({
      where: { id: category.parentId },
    });

    return parent as ICategory | null;
  }

  async getChildren(id: string): Promise<ICategory[]> {
    const children = await this.prisma.category.findMany({
      where: {
        parentId: id,
        deletedAt: null,
      },
      orderBy: { name: 'asc' },
    });

    return children as ICategory[];
  }

  async findAll(
    options?: ICategoryQueryOptions
  ): Promise<{ categories: ICategory[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.CategoryWhereInput = {
      deletedAt: null,
      ...(options?.search && {
        name: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode },
      }),
    };

    const orderBy: Prisma.CategoryOrderByWithRelationInput = {
      [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
    };

    const [categories, total] = await Promise.all([
      this.prisma.category.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          parent: true,
          children: {
            where: { deletedAt: null },
          },
          _count: {
            select: {
              products: {
                where: { deletedAt: null },
              },
            },
          },
        },
      }),
      this.prisma.category.count({ where }),
    ]);

    return { categories: categories as ICategory[], total };
  }

  async search(query: string): Promise<ICategory[]> {
    const categories = await this.prisma.category.findMany({
      where: {
        deletedAt: null,
        name: { contains: query, mode: 'insensitive' },
      },
      orderBy: { name: 'asc' },
      take: 20,
      include: {
        _count: {
          select: {
            products: {
              where: { deletedAt: null },
            },
          },
        },
      },
    });

    return categories as ICategory[];
  }
}
