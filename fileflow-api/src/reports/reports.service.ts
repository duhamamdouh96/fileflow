import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [totalUploads, pending] = await Promise.all([
      this.prisma.upload.count(),
      this.prisma.upload.count({ where: { status: "PENDING" }})
    ]);

    return {totalUploads, pending};
  }
}