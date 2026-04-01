import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './transaction.entity';
import { BudgetsService } from '../budgets/budgets.service';
export declare class CreateTransactionDto {
    amount: number;
    description: string;
    category: string;
    type: TransactionType;
    date: string;
    notes?: string;
    payee?: string;
}
export declare class TransactionsService {
    private readonly repo;
    private readonly budgetsService;
    constructor(repo: Repository<Transaction>, budgetsService: BudgetsService);
    create(userId: string, dto: CreateTransactionDto): Promise<any>;
    findAll(userId: string, filters?: {
        type?: string;
        category?: string;
        startDate?: string;
        endDate?: string;
        search?: string;
    }): Promise<Transaction[]>;
    findOne(userId: string, id: string): Promise<Transaction>;
    update(userId: string, id: string, dto: Partial<CreateTransactionDto>): Promise<Transaction>;
    remove(userId: string, id: string): Promise<void>;
    getMonthlyStats(userId: string, year: number): Promise<any>;
    getCategoryStats(userId: string, type: string, startDate?: string, endDate?: string): Promise<{
        category: any;
        total: number;
    }[]>;
}
