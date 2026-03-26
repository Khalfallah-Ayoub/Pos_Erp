"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShiftResponseDto = void 0;
/**
 * Transform Shift entity to response object
 */
class ShiftResponseDto {
    static fromEntity(shift) {
        return {
            id: shift.id,
            shiftNumber: shift.shiftNumber,
            status: shift.status,
            openingCash: Number(shift.openingCash),
            expectedCash: Number(shift.expectedCash),
            actualCash: shift.actualCash ? Number(shift.actualCash) : null,
            cashDifference: shift.cashDifference ? Number(shift.cashDifference) : null,
            totalSales: Number(shift.totalSales),
            totalRefunds: Number(shift.totalRefunds),
            totalExpenses: Number(shift.totalExpenses),
            totalIn: Number(shift.totalIn),
            totalOut: Number(shift.totalOut),
            openedAt: shift.openedAt,
            closedAt: shift.closedAt,
            notes: shift.notes,
            createdAt: shift.createdAt,
            updatedAt: shift.updatedAt,
        };
    }
    static fromEntities(shifts) {
        return shifts.map(shift => this.fromEntity(shift));
    }
    static currentShift(shift) {
        const timeOpen = shift.openedAt ? new Date().getTime() - new Date(shift.openedAt).getTime() : 0;
        const hours = Math.floor(timeOpen / (1000 * 60 * 60));
        const minutes = Math.floor((timeOpen % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeOpen % (1000 * 60)) / 1000);
        return {
            id: shift.id,
            shiftNumber: shift.shiftNumber,
            status: shift.status,
            openingCash: Number(shift.openingCash),
            totalSales: Number(shift.totalSales),
            totalExpenses: Number(shift.totalExpenses),
            expectedCash: Number(shift.expectedCash),
            salesCount: shift.sales?.length || 0,
            expensesCount: 0, // Will be counted separately
            timeOpen: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
            openedAt: shift.openedAt,
        };
    }
    static closedSummary(shift) {
        const difference = shift.actualCash && shift.expectedCash
            ? Number(shift.actualCash) - Number(shift.expectedCash)
            : 0;
        const discrepancyPercent = shift.expectedCash && Number(shift.expectedCash) > 0
            ? (Math.abs(difference) / Number(shift.expectedCash)) * 100
            : 0;
        return {
            id: shift.id,
            status: shift.status,
            closedAt: shift.closedAt,
            actualCash: shift.actualCash ? Number(shift.actualCash) : null,
            expectedCash: Number(shift.expectedCash),
            cashDifference: difference,
            discrepancyPercent: discrepancyPercent.toFixed(2),
            closedBy: {
                id: '', // Will be populated from service
                fullName: '',
            },
        };
    }
}
exports.ShiftResponseDto = ShiftResponseDto;
//# sourceMappingURL=response.dto.js.map