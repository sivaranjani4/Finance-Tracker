import { UsersService } from './users.service';
declare class UpdateProfileDto {
    name?: string;
    avatar?: string;
    currency?: string;
    budgetCycle?: string;
}
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
        id: string;
        email: string;
        name: string;
        avatar: string;
        currency: string;
        budgetCycle: string;
        createdAt: Date;
        updatedAt: Date;
        transactions: import("../transactions/transaction.entity").Transaction[];
        budgets: import("../budgets/budget.entity").Budget[];
    }>;
    updateProfile(req: any, dto: UpdateProfileDto): Promise<{
        id: string;
        email: string;
        name: string;
        avatar: string;
        currency: string;
        budgetCycle: string;
        createdAt: Date;
        updatedAt: Date;
        transactions: import("../transactions/transaction.entity").Transaction[];
        budgets: import("../budgets/budget.entity").Budget[];
    }>;
}
export {};
