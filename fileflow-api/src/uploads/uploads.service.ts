import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UploadsService {
  constructor(private readonly prisma: PrismaService) {}

  
  create(fileName: string) {
    return this.prisma.upload.create({ data: { fileName } });
  }

  findAll() {
    return this.prisma.upload.findMany({orderBy: { createdAt: 'desc'}});
  }

  async findOne(id: string) {
    const upload = await this.prisma.upload.findUnique({ where: {id} });
    if (!upload) throw new NotFoundException(`Upload ${id} not found`);
    return upload;
  }
}