import { UploadsService } from './uploads.service.js';
export declare class UploadsController {
    private readonly uploadsService;
    constructor(uploadsService: UploadsService);
    create(fileName: string): import("./uploads.service.js").Upload;
    findAll(): import("./uploads.service.js").Upload[];
    findOne(id: string): import("./uploads.service.js").Upload;
}
