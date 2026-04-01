import { BudgetsService, CreateBudgetDto } from './budgets.service';
export declare class BudgetsController {
    private readonly service;
    constructor(service: BudgetsService);
    create(req: any, dto: CreateBudgetDto): Promise<import("./budget.entity").Budget>;
    findAll(req: any, month: string, year: string): Promise<import("./budget.entity").Budget[]>;
    update(req: any, id: string, dto: Partial<CreateBudgetDto>): Promise<import("./budget.entity").Budget>;
    remove(req: any, id: string): Promise<void>;
}
