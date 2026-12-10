import { Injectable } from '@nestjs/common';
import { UploadsService } from '../uploads/uploads.service.js';

@Injectable()
export class ReportsService {
  constructor(private readonly uploadsService: UploadsService) {}   // a service from ANOTHER module

  getSummary() {
    const uploads = this.uploadsService.findAll();
    return {
      totalUploads: uploads.length,
      pending: uploads.filter((upload) => upload.status === 'PENDING').length,
    };
  }
}