import { Module } from '@nestjs/common';
import { UploadsModule } from './uploads/uploads.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { HealthController } from './health/health.controller.js';

@Module({
  imports: [UploadsModule, ReportsModule, UsersModule, AuthModule],
  controllers: [HealthController],
})
export class AppModule {}