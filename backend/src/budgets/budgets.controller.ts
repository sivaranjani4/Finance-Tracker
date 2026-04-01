import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { BudgetsService, CreateBudgetDto } from './budgets.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetsController {
  constructor(private readonly service: BudgetsService) {}

  @Post()
  create(@Request() req, @Body() dto: CreateBudgetDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get()
  findAll(@Request() req, @Query('month') month: string, @Query('year') year: string) {
    return this.service.findAll(req.user.userId, Number(month) || undefined, Number(year) || undefined);
  }

  @Patch(':id')
  update(@Request() req, @Param('id') id: string, @Body() dto: Partial<CreateBudgetDto>) {
    return this.service.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.service.remove(req.user.userId, id);
  }
}
