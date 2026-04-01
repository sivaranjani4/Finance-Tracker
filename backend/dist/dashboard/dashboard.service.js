"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("../transactions/transaction.entity");
const budget_entity_1 = require("../budgets/budget.entity");
let DashboardService = class DashboardService {
    txRepo;
    budgetRepo;
    constructor(txRepo, budgetRepo) {
        this.txRepo = txRepo;
        this.budgetRepo = budgetRepo;
    }
    async getStats(userId, targetMonth, targetYear) {
        const now = new Date();
        const month = targetMonth || (now.getMonth() + 1);
        const year = targetYear || now.getFullYear();
        const [rawTotalInc, rawTotalExp, rawMonthInc, rawMonthExp, recentTransactions] = await Promise.all([
            this.txRepo.createQueryBuilder('t')
                .select('SUM(t.amount)', 'sum')
                .where('t.userId = :userId AND t.type = :type', { userId, type: 'income' })
                .getRawOne(),
            this.txRepo.createQueryBuilder('t')
                .select('SUM(t.amount)', 'sum')
                .where('t.userId = :userId AND t.type = :type', { userId, type: 'expense' })
                .getRawOne(),
            this.txRepo.createQueryBuilder('t')
                .select('SUM(t.amount)', 'sum')
                .where('t.userId = :userId AND t.type = :type', { userId, type: 'income' })
                .andWhere('EXTRACT(MONTH FROM t.date) = :month AND EXTRACT(YEAR FROM t.date) = :year', { month, year })
                .getRawOne(),
            this.txRepo.createQueryBuilder('t')
                .select('SUM(t.amount)', 'sum')
                .where('t.userId = :userId AND t.type = :type', { userId, type: 'expense' })
                .andWhere('EXTRACT(MONTH FROM t.date) = :month AND EXTRACT(YEAR FROM t.date) = :year', { month, year })
                .getRawOne(),
            this.txRepo.find({ where: { userId }, order: { date: 'DESC', createdAt: 'DESC' }, take: 5 }),
        ]);
        const budgets = await this.budgetRepo.find({ where: { userId, month, year } });
        const budgetWithSpent = await Promise.all(budgets.map(async (b) => {
            const spent = await this.txRepo.createQueryBuilder('t')
                .select('SUM(t.amount)', 'sum')
                .where('t.userId = :userId AND t.type = :type AND LOWER(TRIM(t.category)) = LOWER(TRIM(:cat))', { userId, type: 'expense', cat: b.category })
                .andWhere('EXTRACT(MONTH FROM t.date) = :month AND EXTRACT(YEAR FROM t.date) = :year', { month, year })
                .getRawOne();
            return { ...b, spent: Number(spent?.sum || spent?.SUM || 0) };
        }));
        const totalInc = Number(rawTotalInc?.sum || rawTotalInc?.SUM || 0);
        const totalExp = Number(rawTotalExp?.sum || rawTotalExp?.SUM || 0);
        const mInc = Number(rawMonthInc?.sum || rawMonthInc?.SUM || 0);
        const mExp = Number(rawMonthExp?.sum || rawMonthExp?.SUM || 0);
        return {
            totalIncome: totalInc,
            totalExpense: totalExp,
            monthIncome: mInc,
            monthExpense: mExp,
            netWorth: totalInc + totalExp,
            recentTransactions,
            budgets: budgetWithSpent,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(1, (0, typeorm_1.InjectRepository)(budget_entity_1.Budget)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map