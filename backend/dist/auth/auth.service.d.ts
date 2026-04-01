import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    register(email: string, password: string, name: string): Promise<{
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
    login(email: string, password: string): Promise<{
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
