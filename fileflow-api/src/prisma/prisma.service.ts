import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
    super({ adapter });
  }

  async onModuleInit() {            // NestJS calls this when the module starts
    await this.$connect();
  }

  async onModuleDestroy() {         // ...and this when the app shuts down
    await this.$disconnect();
  }
}