import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget } from './budget.entity';

import { IsString, IsNumber, IsOptional, IsHexColor } from 'class-validator';

export class CreateBudgetDto {
  @IsString()
  category: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  period?: string;

  @IsNumber()
  month: number;

  @IsNumber()
  year: number;

  @IsOptional()
  @IsString()
  color?: string;
}

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget) private readonly repo: Repository<Budget>,
  ) {}

  async create(userId: string, dto: CreateBudgetDto): Promise<Budget> {
    const { category, month, year, amount, color } = dto;
    try {
      // Ensure all fields are explicitly cast to numeric types for DB safety
      const b = new Budget();
      b.category = category?.trim();
      b.amount = Number(amount);
      b.month = Number(month);
      b.year = Number(year);
      b.userId = userId;
      b.color = color || '#6366f1';
      b.period = 'monthly';

      console.log('SAVING_BUDGET:', b);
      return await this.repo.save(b);
    } catch (error) {
      console.error('FORCE_SAVE_ERROR:', error);
      throw error;
    }
  }

  async findAll(userId: string, month?: number, year?: number): Promise<Budget[]> {
    const where: any = { userId };
    if (month) where.month = month;
    if (year) where.year = year;
    
    const budgets = await this.repo.find({ where, order: { category: 'ASC' } });
    
    // Calculate spent amount for each budget if month/year are provided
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

  async update(userId: string, id: string, dto: Partial<CreateBudgetDto>): Promise<Budget> {
    const budget = await this.repo.findOne({ where: { id, userId } });
    if (!budget) throw new NotFoundException('Budget not found');
    
    // Robustly apply updates with absolute type-casting
    if (dto.category) budget.category = dto.category.trim();
    if (dto.amount !== undefined) budget.amount = Number(dto.amount);
    if (dto.month !== undefined) budget.month = Number(dto.month);
    if (dto.year !== undefined) budget.year = Number(dto.year);
    if (dto.color) budget.color = dto.color;
    if (dto.period) budget.period = dto.period;

    console.log('UPDATING_BUDGET:', budget);
    return this.repo.save(budget);
  }

  async remove(userId: string, id: string): Promise<void> {
    const budget = await this.repo.findOne({ where: { id, userId } });
    if (!budget) throw new NotFoundException('Budget not found');
    await this.repo.remove(budget);
  }
}
