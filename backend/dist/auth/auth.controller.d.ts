import { AuthService } from './auth.service';
declare class RegisterDto {
    email: string;
    password: string;
    name: string;
}
declare class LoginDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        user: {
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
        };
        token: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: {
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
        };
        token: string;
    }>;
}
export {};
