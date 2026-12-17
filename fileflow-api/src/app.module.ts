import { Module } from '@nestjs/common';
import { UploadsModule } from './uploads/uploads.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { HealthController } from './health/health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),   // loads .env into process.env
    UploadsModule, 
    ReportsModule, 
    UsersModule, 
    AuthModule, PrismaModule
  ],
  controllers: [HealthController],
})
export class AppModule {}