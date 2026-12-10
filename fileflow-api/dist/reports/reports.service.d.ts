import { UploadsService } from '../uploads/uploads.service.js';
export declare class ReportsService {
    private readonly uploadsService;
    constructor(uploadsService: UploadsService);
    getSummary(): {
        totalUploads: number;
        pending: number;
    };
}
