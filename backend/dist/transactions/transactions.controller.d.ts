import { TransactionsService } from './transactions.service';
import { TransactionType } from './transaction.entity';
declare class CreateTxDto {
    amount: number;
    description: string;
    category: string;
    type: TransactionType;
    date: string;
    notes?: string;
    payee?: string;
}
export declare class TransactionsController {
    private readonly service;
    constructor(service: TransactionsService);
    create(req: any, dto: CreateTxDto): Promise<any>;
    findAll(req: any, query: any): Promise<import("./transaction.entity").Transaction[]>;
    monthlyStats(req: any, year: string): Promise<any>;
    categoryStats(req: any, q: any): Promise<{
        category: any;
        total: number;
    }[]>;
    findOne(req: any, id: string): Promise<import("./transaction.entity").Transaction>;
    update(req: any, id: string, dto: Partial<CreateTxDto>): Promise<import("./transaction.entity").Transaction>;
    remove(req: any, id: string): Promise<void>;
}
export {};
