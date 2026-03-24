"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryRepository = void 0;
/**
 * Category Repository
 * Repository Pattern: Handles all database operations for Category entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements ICategoryRepository interface
 */
class CategoryRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findById(id) {
        const category = await this.prisma.category.findUnique({
            where: { id },
        });
        return category;
    }
    async findByName(name) {
        const category = await this.prisma.category.findFirst({
            where: {
                name: {
                    equals: name,
                    mode: 'insensitive',
                },
                deletedAt: null,
            },
        });
        return category;
    }
    async create(data) {
        const category = await this.prisma.category.create({
            data: {
                name: data.name,
                description: data.description || null,
                parentId: data.parentId || null,
            },
        });
        return category;
    }
    async update(id, data) {
        const category = await this.prisma.category.update({
            where: { id },
            data: {
                ...(data.name !== undefined && { name: data.name }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.parentId !== undefined && { parentId: data.parentId }),
            },
        });
        return category;
    }
    async softDelete(id) {
        await this.prisma.category.update({
            where: { id },
            data: {
                deletedAt: new Date(),
            },
        });
    }
    async restore(id) {
        await this.prisma.category.update({
            where: { id },
            data: {
                deletedAt: null,
            },
        });
    }
    async getTree() {
        const categories = await this.prisma.category.findMany({
            where: { deletedAt: null },
            orderBy: { name: 'asc' },
        });
        // Build tree structure: categories without parent are roots
        const categoryMap = new Map();
        const roots = [];
        // First pass: create all nodes
        for (const category of categories) {
            const treeNode = {
                ...category,
                children: [],
            };
            categoryMap.set(category.id, treeNode);
        }
        // Second pass: build parent-child relationships
        for (const category of categories) {
            const treeNode = categoryMap.get(category.id);
            if (category.parentId) {
                const parent = categoryMap.get(category.parentId);
                if (parent) {
                    if (!parent.children) {
                        parent.children = [];
                    }
                    parent.children.push(treeNode);
                }
            }
            else {
                roots.push(treeNode);
            }
        }
        return roots;
    }
    async getWithProducts(id) {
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
        if (!category)
            return null;
        return {
            ...category,
            products: category.products,
        };
    }
    async getParent(id) {
        const category = await this.prisma.category.findUnique({
            where: { id },
        });
        if (!category || !category.parentId)
            return null;
        const parent = await this.prisma.category.findUnique({
            where: { id: category.parentId },
        });
        return parent;
    }
    async getChildren(id) {
        const children = await this.prisma.category.findMany({
            where: {
                parentId: id,
                deletedAt: null,
            },
            orderBy: { name: 'asc' },
        });
        return children;
    }
    async findAll(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            deletedAt: null,
            ...(options?.search && {
                name: { contains: options.search, mode: 'insensitive' },
            }),
        };
        const orderBy = {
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
        return { categories: categories, total };
    }
    async search(query) {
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
        return categories;
    }
}
exports.CategoryRepository = CategoryRepository;
//# sourceMappingURL=CategoryRepository.js.map