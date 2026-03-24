import { PrismaClient } from '@prisma/client';
/**
 * Database Configuration
 * Singleton Pattern: Single database instance
 */
declare class Database {
    private static instance;
    private constructor();
    static getInstance(): PrismaClient;
    static connect(): Promise<void>;
    static disconnect(): Promise<void>;
}
export declare const prisma: PrismaClient<import(".prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
export { Database };
//# sourceMappingURL=database.d.ts.map