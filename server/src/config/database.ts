import { PrismaClient } from '@prisma/client';
import { env } from './env';

/**
 * Database Configuration
 * Singleton Pattern: Single database instance
 */
class Database {
  private static instance: PrismaClient | null = null;

  private constructor() {}

  public static getInstance(): PrismaClient {
    if (!Database.instance) {
      Database.instance = new PrismaClient({
        log: env.isDevelopment ? ['query', 'info', 'warn', 'error'] : ['error'],
      });
    }
    return Database.instance;
  }

  public static async connect(): Promise<void> {
    const prisma = Database.getInstance();
    await prisma.$connect();
    console.log('✅ Database connected successfully');
  }

  public static async disconnect(): Promise<void> {
    if (Database.instance) {
      await Database.instance.$disconnect();
      Database.instance = null;
      console.log('🔌 Database disconnected');
    }
  }
}

export const prisma = Database.getInstance();
export { Database };
