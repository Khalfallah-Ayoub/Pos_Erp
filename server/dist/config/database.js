"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Database = exports.prisma = void 0;
const client_1 = require("@prisma/client");
const env_1 = require("./env");
/**
 * Database Configuration
 * Singleton Pattern: Single database instance
 */
class Database {
    static instance = null;
    constructor() { }
    static getInstance() {
        if (!Database.instance) {
            Database.instance = new client_1.PrismaClient({
                log: env_1.env.isDevelopment ? ['query', 'info', 'warn', 'error'] : ['error'],
            });
        }
        return Database.instance;
    }
    static async connect() {
        const prisma = Database.getInstance();
        await prisma.$connect();
        console.log('✅ Database connected successfully');
    }
    static async disconnect() {
        if (Database.instance) {
            await Database.instance.$disconnect();
            Database.instance = null;
            console.log('🔌 Database disconnected');
        }
    }
}
exports.Database = Database;
exports.prisma = Database.getInstance();
//# sourceMappingURL=database.js.map