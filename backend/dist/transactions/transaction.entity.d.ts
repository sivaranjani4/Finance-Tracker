import { User } from '../users/user.entity';
export declare enum TransactionType {
    INCOME = "income",
    EXPENSE = "expense"
}
export declare class Transaction {
    id: string;
    amount: number;
    description: string;
    category: string;
    type: TransactionType;
    date: string;
    notes: string;
    payee: string;
    user: User;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}
