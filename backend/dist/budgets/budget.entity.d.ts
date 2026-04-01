import { User } from '../users/user.entity';
export declare class Budget {
    id: string;
    category: string;
    amount: number;
    period: string;
    month: number;
    year: number;
    color: string;
    user: User;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}
