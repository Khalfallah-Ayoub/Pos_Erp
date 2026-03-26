"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShiftRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
/**
 * Shift Repository - Data Access Layer
 */
class ShiftRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * Create a new shift
     */
    async create(data) {
        const shiftNumber = await this.generateShiftNumber();
        const shift = await this.prisma.shift.create({
            data: {
                shiftNumber,
                openedById: data.openedById,
                openingCash: new library_1.Decimal(data.openingCash),
                expectedCash: new library_1.Decimal(data.openingCash), // Initially equals opening cash
                status: 'OPEN',
                totalSales: new library_1.Decimal(0),
                totalRefunds: new library_1.Decimal(0),
                totalExpenses: new library_1.Decimal(0),
                totalIn: new library_1.Decimal(0),
                totalOut: new library_1.Decimal(0),
                notes: data.notes || null,
                openedAt: new Date(),
            },
        });
        return this.mapShiftToInterface(shift);
    }
    /**
     * Find shift by ID
     */
    async findById(id) {
        const shift = await this.prisma.shift.findUnique({
            where: { id },
        });
        return shift ? this.mapShiftToInterface(shift) : null;
    }
    /**
     * Find all shifts with pagination and filtering
     */
    async findAll(options) {
        const page = options.page || 1;
        const limit = options.limit || 10;
        const skip = (page - 1) * limit;
        const where = {};
        if (options.status) {
            where.status = options.status;
        }
        if (options.userId) {
            where.openedById = options.userId;
        }
        if (options.date) {
            const startOfDay = new Date(options.date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(options.date);
            endOfDay.setHours(23, 59, 59, 999);
            where.openedAt = {
                gte: startOfDay,
                lte: endOfDay,
            };
        }
        if (options.startDate && options.endDate) {
            where.openedAt = {
                gte: options.startDate,
                lte: options.endDate,
            };
        }
        where.deletedAt = null; // Soft delete filter
        const [shifts, total] = await Promise.all([
            this.prisma.shift.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    [options.sortBy || 'openedAt']: options.sortOrder || 'desc',
                },
            }),
            this.prisma.shift.count({ where }),
        ]);
        return {
            shifts: shifts.map(shift => this.mapShiftToInterface(shift)),
            total,
        };
    }
    /**
     * Update shift
     */
    async update(id, data) {
        const updateData = {};
        if (data.status !== undefined)
            updateData.status = data.status;
        if (data.actualCash !== undefined)
            updateData.actualCash = data.actualCash === null ? null : new library_1.Decimal(String(data.actualCash));
        if (data.cashDifference !== undefined)
            updateData.cashDifference = data.cashDifference === null ? null : new library_1.Decimal(String(data.cashDifference));
        if (data.closedAt !== undefined)
            updateData.closedAt = data.closedAt;
        if (data.closedById !== undefined)
            updateData.closedById = data.closedById;
        if (data.notes !== undefined)
            updateData.notes = data.notes;
        if (data.totalSales !== undefined)
            updateData.totalSales = new library_1.Decimal(String(data.totalSales));
        if (data.totalExpenses !== undefined)
            updateData.totalExpenses = new library_1.Decimal(String(data.totalExpenses));
        if (data.totalRefunds !== undefined)
            updateData.totalRefunds = new library_1.Decimal(String(data.totalRefunds));
        if (data.totalIn !== undefined)
            updateData.totalIn = new library_1.Decimal(String(data.totalIn));
        if (data.totalOut !== undefined)
            updateData.totalOut = new library_1.Decimal(String(data.totalOut));
        if (data.expectedCash !== undefined)
            updateData.expectedCash = new library_1.Decimal(String(data.expectedCash));
        updateData.updatedAt = new Date();
        const shift = await this.prisma.shift.update({
            where: { id },
            data: updateData,
        });
        return this.mapShiftToInterface(shift);
    }
    /**
     * Soft delete shift
     */
    async softDelete(id) {
        await this.prisma.shift.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    /**
     * Find shifts by status
     */
    async findByStatus(status, options) {
        const opts = { ...options, status };
        return this.findAll(opts);
    }
    /**
     * Find shifts by user
     */
    async findByUser(userId, options) {
        const opts = { ...options, userId };
        return this.findAll(opts);
    }
    /**
     * Find open shift for a user
     */
    async findOpenByUser(userId) {
        const shift = await this.prisma.shift.findFirst({
            where: {
                openedById: userId,
                status: 'OPEN',
                deletedAt: null,
            },
        });
        return shift ? this.mapShiftToInterface(shift) : null;
    }
    /**
     * Find shifts by date range
     */
    async findByDateRange(startDate, endDate, options) {
        const opts = { ...options, startDate, endDate };
        return this.findAll(opts);
    }
    /**
     * Find shifts by specific date
     */
    async findByDate(date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        const shifts = await this.prisma.shift.findMany({
            where: {
                openedAt: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
                deletedAt: null,
            },
            orderBy: { openedAt: 'desc' },
        });
        return shifts.map(shift => this.mapShiftToInterface(shift));
    }
    /**
     * Get shift statistics
     */
    async getShiftStatistics(id) {
        const shift = await this.prisma.shift.findUnique({
            where: { id },
        });
        if (!shift) {
            return {
                totalSales: 0,
                totalExpenses: 0,
                totalRefunds: 0,
                totalIn: 0,
                totalOut: 0,
                expectedCash: 0,
            };
        }
        return {
            totalSales: Number(shift.totalSales),
            totalExpenses: Number(shift.totalExpenses),
            totalRefunds: Number(shift.totalRefunds),
            totalIn: Number(shift.totalIn),
            totalOut: Number(shift.totalOut),
            expectedCash: Number(shift.expectedCash),
        };
    }
    /**
     * Generate unique shift number
     * Format: APP-YYYY-MM-DD-###
     */
    async generateShiftNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        // Count shifts created today
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);
        const count = await this.prisma.shift.count({
            where: {
                createdAt: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
        });
        const sequence = String(count + 1).padStart(3, '0');
        return `APP-${year}-${month}-${day}-${sequence}`;
    }
    /**
     * Count total shifts
     */
    async count() {
        return this.prisma.shift.count({
            where: { deletedAt: null },
        });
    }
    /**
     * Map Prisma Shift to IShift interface
     */
    mapShiftToInterface(shift) {
        return {
            id: shift.id,
            shiftNumber: shift.shiftNumber,
            openedById: shift.openedById,
            closedById: shift.closedById,
            status: shift.status,
            openingCash: shift.openingCash,
            expectedCash: shift.expectedCash,
            actualCash: shift.actualCash,
            cashDifference: shift.cashDifference,
            totalSales: shift.totalSales,
            totalRefunds: shift.totalRefunds,
            totalExpenses: shift.totalExpenses,
            totalIn: shift.totalIn,
            totalOut: shift.totalOut,
            openedAt: shift.openedAt,
            closedAt: shift.closedAt,
            notes: shift.notes,
            localId: shift.localId,
            isSynced: shift.isSynced,
            syncedAt: shift.syncedAt,
            createdAt: shift.createdAt,
            updatedAt: shift.updatedAt,
            deletedAt: shift.deletedAt,
        };
    }
}
exports.ShiftRepository = ShiftRepository;
//# sourceMappingURL=ShiftRepository.js.map