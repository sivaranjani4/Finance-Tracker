import { Repository } from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';
import { Budget } from '../budgets/budget.entity';
export declare class DashboardService {
    private txRepo;
    private budgetRepo;
    constructor(txRepo: Repository<Transaction>, budgetRepo: Repository<Budget>);
    getStats(userId: string, targetMonth?: number, targetYear?: number): Promise<{
        totalIncome: number;
        totalExpense: number;
        monthIncome: number;
        monthExpense: number;
        netWorth: number;
        recentTransactions: Transaction[];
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
