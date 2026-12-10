import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module.js';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

@Module({
  imports: [UploadsModule],                             // ✅ brings in what UploadsModule exports
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}