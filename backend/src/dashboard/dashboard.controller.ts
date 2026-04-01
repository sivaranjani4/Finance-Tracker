import { Controller, Get, UseGuards, Request, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('stats')
  getStats(@Request() req, @Query('month') month?: string, @Query('year') year?: string) {
    return this.service.getStats(
      req.user.userId, 
      month ? Number(month) : undefined, 
      year ? Number(year) : undefined
    );
  }
}
