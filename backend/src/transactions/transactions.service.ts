import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Transaction, TransactionType } from './transaction.entity';
import { BudgetsService } from '../budgets/budgets.service';

export class CreateTransactionDto {
  amount: number;
  description: string;
  category: string;
  type: TransactionType;
  date: string;
  notes?: string;
  payee?: string;
}

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly repo: Repository<Transaction>,
    private readonly budgetsService: BudgetsService,
  ) {}

  async create(userId: string, dto: CreateTransactionDto): Promise<any> {
    const tx = this.repo.create({
      ...dto,
      category: dto.category?.trim(),
      amount: Number(dto.amount),
      userId,
    });
    const savedTx = await this.repo.save(tx);

    // If it's an expense, check budget
    if (dto.type === TransactionType.EXPENSE) {
      try {
        const date = new Date(dto.date);
        const month = date.getMonth() + 1;
        const year = date.getFullYear();

        const budgets = await this.budgetsService.findAll(userId, month, year);
        const categoryBudget = budgets.find(b => b.category.toLowerCase() === dto.category.toLowerCase());

        if (categoryBudget) {
          // Total spending for this category this month
          const startOfMonth = new Date(year, month - 1, 1).toISOString();
          const endOfMonth = new Date(year, month, 0, 23, 59, 59).toISOString();

          const { total } = await this.repo.createQueryBuilder('t')
            .select('SUM(t.amount)', 'total')
            .where('t.userId = :userId', { userId })
            .andWhere('t.category = :category', { category: dto.category })
            .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
            .andWhere('t.date BETWEEN :start AND :end', { start: startOfMonth, end: endOfMonth })
            .getRawOne();

          if (Number(total) > Number(categoryBudget.amount)) {
            return {
              ...savedTx,
              warning: `Budget exceeded for ${categoryBudget.category}! (Spent: ${total}, Limit: ${categoryBudget.amount})`
            };
          }
        }
      } catch (err) {
        console.error('Budget check error:', err.message);
        // Don't fail the transaction if budget check fails
      }
    }

    return savedTx;
  }

  async findAll(userId: string, filters?: { type?: string; category?: string; startDate?: string; endDate?: string; search?: string }) {
    const qb = this.repo.createQueryBuilder('t')
      .where('t.userId = :userId', { userId })
      .orderBy('t.date', 'DESC')
      .addOrderBy('t.createdAt', 'DESC');

    if (filters?.type) qb.andWhere('t.type = :type', { type: filters.type });
    if (filters?.category) qb.andWhere('t.category = :category', { category: filters.category });
    if (filters?.startDate) qb.andWhere('t.date >= :startDate', { startDate: filters.startDate });
    if (filters?.endDate) qb.andWhere('t.date <= :endDate', { endDate: filters.endDate });
    if (filters?.search) qb.andWhere('(t.description ILIKE :s OR t.payee ILIKE :s)', { s: `%${filters.search}%` });

    return qb.getMany();
  }

  async findOne(userId: string, id: string): Promise<Transaction> {
    const t = await this.repo.findOne({ where: { id, userId } });
    if (!t) throw new NotFoundException('Transaction not found');
    return t;
  }

  async update(userId: string, id: string, dto: Partial<CreateTransactionDto>): Promise<Transaction> {
    const t = await this.findOne(userId, id);
    Object.assign(t, dto);
    return this.repo.save(t);
  }

  async remove(userId: string, id: string): Promise<void> {
    const t = await this.findOne(userId, id);
    await this.repo.remove(t);
  }

  async getMonthlyStats(userId: string, year: number) {
    const results = await this.repo.query(
      `SELECT EXTRACT(MONTH FROM date) as month,
        SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as expense
       FROM transactions WHERE "userId" = $1 AND EXTRACT(YEAR FROM date) = $2
       GROUP BY month ORDER BY month`,
      [userId, year],
    );
    return results;
  }

  async getCategoryStats(userId: string, type: string, startDate?: string, endDate?: string) {
    const qb = this.repo.createQueryBuilder('t')
      .select('t.category', 'category')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('t.type = :type', { type })
      .groupBy('t.category')
      .orderBy('total', 'DESC');
    if (startDate) qb.andWhere('t.date >= :startDate', { startDate });
    if (endDate) qb.andWhere('t.date <= :endDate', { endDate });
    
    // cast total to number since pg returns strings for SUM
    const results = await qb.getRawMany();
    // Use r.category OR r.t_category if TypeORM prefixing occurred
    return results.map(r => ({
      category: r.category || r.t_category,
      total: Number(r.total || 0)
    }));
  }
}
