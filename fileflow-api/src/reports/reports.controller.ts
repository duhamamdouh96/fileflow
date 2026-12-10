import { Controller, Get } from '@nestjs/common';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('summary')                                       // GET /reports/summary
  getSummary() {
    return this.reportsService.getSummary();
  }
}