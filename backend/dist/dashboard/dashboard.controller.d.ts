import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly service;
    constructor(service: DashboardService);
    getStats(req: any, month?: string, year?: string): Promise<{
        totalIncome: number;
        totalExpense: number;
        monthIncome: number;
        monthExpense: number;
        netWorth: number;
        recentTransactions: import("../transactions/transaction.entity").Transaction[];
        budgets: {
            spent: number;
            id: string;
            category: string;
            amount: number;
            period: string;
            month: number;
            year: number;
            color: string;
            user: import("../users/user.entity").User;
            userId: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
}
