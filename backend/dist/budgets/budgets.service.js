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
exports.BudgetsService = exports.CreateBudgetDto = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const budget_entity_1 = require("./budget.entity");
const class_validator_1 = require("class-validator");
class CreateBudgetDto {
    category;
    amount;
    period;
    month;
    year;
    color;
}
exports.CreateBudgetDto = CreateBudgetDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBudgetDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateBudgetDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBudgetDto.prototype, "period", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateBudgetDto.prototype, "month", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateBudgetDto.prototype, "year", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBudgetDto.prototype, "color", void 0);
let BudgetsService = class BudgetsService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async create(userId, dto) {
        const { category, month, year, amount, color } = dto;
        try {
            const b = new budget_entity_1.Budget();
            b.category = category?.trim();
            b.amount = Number(amount);
            b.month = Number(month);
            b.year = Number(year);
            b.userId = userId;
            b.color = color || '#6366f1';
            b.period = 'monthly';
            console.log('SAVING_BUDGET:', b);
            return await this.repo.save(b);
        }
        catch (error) {
            console.error('FORCE_SAVE_ERROR:', error);
            throw error;
        }
    }
    async findAll(userId, month, year) {
        const where = { userId };
        if (month)
            where.month = month;
        if (year)
            where.year = year;
        const budgets = await this.repo.find({ where, order: { category: 'ASC' } });
        if (month && year) {
            const results = await this.repo.query(`
        SELECT category, SUM(amount) as total
        FROM transactions
        WHERE "userId" = $1 
          AND type = 'expense'
          AND EXTRACT(MONTH FROM date) = $2
          AND EXTRACT(YEAR FROM date) = $3
        GROUP BY category
      `, [userId, month, year]);
            const spentMap = new Map(results.map(r => [r.category?.toLowerCase().trim(), Number(r.total)]));
            return budgets.map(b => ({
                ...b,
                spent: spentMap.get(b.category?.toLowerCase().trim()) || 0
            }));
        }
        return budgets;
    }
    async update(userId, id, dto) {
        const budget = await this.repo.findOne({ where: { id, userId } });
        if (!budget)
            throw new common_1.NotFoundException('Budget not found');
        if (dto.category)
            budget.category = dto.category.trim();
        if (dto.amount !== undefined)
            budget.amount = Number(dto.amount);
        if (dto.month !== undefined)
            budget.month = Number(dto.month);
        if (dto.year !== undefined)
            budget.year = Number(dto.year);
        if (dto.color)
            budget.color = dto.color;
        if (dto.period)
            budget.period = dto.period;
        console.log('UPDATING_BUDGET:', budget);
        return this.repo.save(budget);
    }
    async remove(userId, id) {
        const budget = await this.repo.findOne({ where: { id, userId } });
        if (!budget)
            throw new common_1.NotFoundException('Budget not found');
        await this.repo.remove(budget);
    }
};
exports.BudgetsService = BudgetsService;
exports.BudgetsService = BudgetsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(budget_entity_1.Budget)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], BudgetsService);
//# sourceMappingURL=budgets.service.js.map