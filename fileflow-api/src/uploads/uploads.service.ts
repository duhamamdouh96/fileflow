import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export interface Upload {
  id: string;
  fileName: string;
  status: 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED';
  createdAt: Date;
}

@Injectable()
export class UploadsService {
  private readonly uploads: Upload[] = [];          // in memory for today; PostgreSQL on Day 10

  create(fileName: string): Upload {
    const upload: Upload = { id: randomUUID(), fileName, status: 'PENDING', createdAt: new Date() };
    this.uploads.push(upload);
    return upload;
  }

  findAll(): Upload[] {
    return this.uploads;
  }

  findOne(id: string): Upload {
    const upload = this.uploads.find((item) => item.id === id);
    if (!upload) throw new NotFoundException(`Upload ${id} not found`);   // NestJS turns this into a 404
    return upload;
  }
}