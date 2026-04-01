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
exports.TransactionsService = exports.CreateTransactionDto = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("./transaction.entity");
const budgets_service_1 = require("../budgets/budgets.service");
class CreateTransactionDto {
    amount;
    description;
    category;
    type;
    date;
    notes;
    payee;
}
exports.CreateTransactionDto = CreateTransactionDto;
let TransactionsService = class TransactionsService {
    repo;
    budgetsService;
    constructor(repo, budgetsService) {
        this.repo = repo;
        this.budgetsService = budgetsService;
    }
    async create(userId, dto) {
        const tx = this.repo.create({
            ...dto,
            category: dto.category?.trim(),
            amount: Number(dto.amount),
            userId,
        });
        const savedTx = await this.repo.save(tx);
        if (dto.type === transaction_entity_1.TransactionType.EXPENSE) {
            try {
                const date = new Date(dto.date);
                const month = date.getMonth() + 1;
                const year = date.getFullYear();
                const budgets = await this.budgetsService.findAll(userId, month, year);
                const categoryBudget = budgets.find(b => b.category.toLowerCase() === dto.category.toLowerCase());
                if (categoryBudget) {
                    const startOfMonth = new Date(year, month - 1, 1).toISOString();
                    const endOfMonth = new Date(year, month, 0, 23, 59, 59).toISOString();
                    const { total } = await this.repo.createQueryBuilder('t')
                        .select('SUM(t.amount)', 'total')
                        .where('t.userId = :userId', { userId })
                        .andWhere('t.category = :category', { category: dto.category })
                        .andWhere('t.type = :type', { type: transaction_entity_1.TransactionType.EXPENSE })
                        .andWhere('t.date BETWEEN :start AND :end', { start: startOfMonth, end: endOfMonth })
                        .getRawOne();
                    if (Number(total) > Number(categoryBudget.amount)) {
                        return {
                            ...savedTx,
                            warning: `Budget exceeded for ${categoryBudget.category}! (Spent: ${total}, Limit: ${categoryBudget.amount})`
                        };
                    }
                }
            }
            catch (err) {
                console.error('Budget check error:', err.message);
            }
        }
        return savedTx;
    }
    async findAll(userId, filters) {
        const qb = this.repo.createQueryBuilder('t')
            .where('t.userId = :userId', { userId })
            .orderBy('t.date', 'DESC')
            .addOrderBy('t.createdAt', 'DESC');
        if (filters?.type)
            qb.andWhere('t.type = :type', { type: filters.type });
        if (filters?.category)
            qb.andWhere('t.category = :category', { category: filters.category });
        if (filters?.startDate)
            qb.andWhere('t.date >= :startDate', { startDate: filters.startDate });
        if (filters?.endDate)
            qb.andWhere('t.date <= :endDate', { endDate: filters.endDate });
        if (filters?.search)
            qb.andWhere('(t.description ILIKE :s OR t.payee ILIKE :s)', { s: `%${filters.search}%` });
        return qb.getMany();
    }
    async findOne(userId, id) {
        const t = await this.repo.findOne({ where: { id, userId } });
        if (!t)
            throw new common_1.NotFoundException('Transaction not found');
        return t;
    }
    async update(userId, id, dto) {
        const t = await this.findOne(userId, id);
        Object.assign(t, dto);
        return this.repo.save(t);
    }
    async remove(userId, id) {
        const t = await this.findOne(userId, id);
        await this.repo.remove(t);
    }
    async getMonthlyStats(userId, year) {
        const results = await this.repo.query(`SELECT EXTRACT(MONTH FROM date) as month,
        SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as expense
       FROM transactions WHERE "userId" = $1 AND EXTRACT(YEAR FROM date) = $2
       GROUP BY month ORDER BY month`, [userId, year]);
        return results;
    }
    async getCategoryStats(userId, type, startDate, endDate) {
        const qb = this.repo.createQueryBuilder('t')
            .select('t.category', 'category')
            .addSelect('SUM(t.amount)', 'total')
            .where('t.userId = :userId', { userId })
            .andWhere('t.type = :type', { type })
            .groupBy('t.category')
            .orderBy('total', 'DESC');
        if (startDate)
            qb.andWhere('t.date >= :startDate', { startDate });
        if (endDate)
            qb.andWhere('t.date <= :endDate', { endDate });
        const results = await qb.getRawMany();
        return results.map(r => ({
            category: r.category || r.t_category,
            total: Number(r.total || 0)
        }));
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        budgets_service_1.BudgetsService])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map