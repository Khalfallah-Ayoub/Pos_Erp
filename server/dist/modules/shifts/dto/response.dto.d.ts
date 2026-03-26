import { IShift } from '../interfaces';
/**
 * Transform Shift entity to response object
 */
export declare class ShiftResponseDto {
    static fromEntity(shift: IShift): {
        id: string;
        shiftNumber: string;
        status: import(".prisma/client").$Enums.ShiftStatus;
        openingCash: number;
        expectedCash: number;
        actualCash: number | null;
        cashDifference: number | null;
        totalSales: number;
        totalRefunds: number;
        totalExpenses: number;
        totalIn: number;
        totalOut: number;
        openedAt: Date;
        closedAt: Date | null;
        notes: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    static fromEntities(shifts: IShift[]): {
        id: string;
        shiftNumber: string;
        status: import(".prisma/client").$Enums.ShiftStatus;
        openingCash: number;
        expectedCash: number;
        actualCash: number | null;
        cashDifference: number | null;
        totalSales: number;
        totalRefunds: number;
        totalExpenses: number;
        totalIn: number;
        totalOut: number;
        openedAt: Date;
        closedAt: Date | null;
        notes: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    static currentShift(shift: IShift & {
        sales?: any[];
    }): {
        id: string;
        shiftNumber: string;
        status: import(".prisma/client").$Enums.ShiftStatus;
        openingCash: number;
        totalSales: number;
        totalExpenses: number;
        expectedCash: number;
        salesCount: number;
        expensesCount: number;
        timeOpen: string;
        openedAt: Date;
    };
    static closedSummary(shift: IShift): {
        id: string;
        status: import(".prisma/client").$Enums.ShiftStatus;
        closedAt: Date | null;
        actualCash: number | null;
        expectedCash: number;
        cashDifference: number;
        discrepancyPercent: string;
        closedBy: {
            id: string;
            fullName: string;
        };
    };
}
//# sourceMappingURL=response.dto.d.ts.map