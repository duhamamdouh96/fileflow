var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { UploadsService } from '../uploads/uploads.service.js';
let ReportsService = class ReportsService {
    uploadsService;
    constructor(uploadsService) {
        this.uploadsService = uploadsService;
    }
    getSummary() {
        const uploads = this.uploadsService.findAll();
        return {
            totalUploads: uploads.length,
            pending: uploads.filter((upload) => upload.status === 'PENDING').length,
        };
    }
};
ReportsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [UploadsService])
], ReportsService);
export { ReportsService };
//# sourceMappingURL=reports.service.js.map