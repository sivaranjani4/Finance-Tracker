import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';
import { Budget } from '../budgets/budget.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction) private txRepo: Repository<Transaction>,
    @InjectRepository(Budget) private budgetRepo: Repository<Budget>,
  ) {}

  async getStats(userId: string, targetMonth?: number, targetYear?: number) {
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
        .where('t.userId = :userId AND t.type = :type AND LOWER(TRIM(t.category)) = LOWER(TRIM(:cat))', 
          { userId, type: 'expense', cat: b.category })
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
}
