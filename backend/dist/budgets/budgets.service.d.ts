import { Repository } from 'typeorm';
import { Budget } from './budget.entity';
export declare class CreateBudgetDto {
    category: string;
    amount: number;
    period?: string;
    month: number;
    year: number;
    color?: string;
}
export declare class BudgetsService {
    private readonly repo;
    constructor(repo: Repository<Budget>);
    create(userId: string, dto: CreateBudgetDto): Promise<Budget>;
    findAll(userId: string, month?: number, year?: number): Promise<Budget[]>;
    update(userId: string, id: string, dto: Partial<CreateBudgetDto>): Promise<Budget>;
    remove(userId: string, id: string): Promise<void>;
}
