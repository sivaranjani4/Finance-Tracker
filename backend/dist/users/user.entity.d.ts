import { Transaction } from '../transactions/transaction.entity';
import { Budget } from '../budgets/budget.entity';
export declare class User {
    id: string;
    email: string;
    password: string;
    name: string;
    avatar: string;
    currency: string;
    budgetCycle: string;
    createdAt: Date;
    updatedAt: Date;
    transactions: Transaction[];
    budgets: Budget[];
}
