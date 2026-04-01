import {
  Controller, Get, Post, Patch, Delete, Body,
  Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { TransactionsService, CreateTransactionDto } from './transactions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TransactionType } from './transaction.entity';
import { IsEnum, IsNumber, IsString, IsOptional, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

class CreateTxDto {
  @Type(() => Number) @IsNumber() amount: number;
  @IsString() description: string;
  @IsString() category: string;
  @IsEnum(TransactionType) type: TransactionType;
  @IsDateString() date: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() payee?: string;
}

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private readonly service: TransactionsService) {}

  @Post()
  create(@Request() req, @Body() dto: CreateTxDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get()
  findAll(@Request() req, @Query() query: any) {
    return this.service.findAll(req.user.userId, query);
  }

  @Get('stats/monthly')
  monthlyStats(@Request() req, @Query('year') year: string) {
    return this.service.getMonthlyStats(req.user.userId, Number(year) || new Date().getFullYear());
  }

  @Get('stats/categories')
  categoryStats(@Request() req, @Query() q: any) {
    return this.service.getCategoryStats(req.user.userId, q.type || 'expense', q.startDate, q.endDate);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.service.findOne(req.user.userId, id);
  }

  @Patch(':id')
  update(@Request() req, @Param('id') id: string, @Body() dto: Partial<CreateTxDto>) {
    return this.service.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.service.remove(req.user.userId, id);
  }
}
