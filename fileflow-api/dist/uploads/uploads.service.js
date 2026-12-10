var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
let UploadsService = class UploadsService {
    uploads = [];
    create(fileName) {
        const upload = { id: randomUUID(), fileName, status: 'PENDING', createdAt: new Date() };
        this.uploads.push(upload);
        return upload;
    }
    findAll() {
        return this.uploads;
    }
    findOne(id) {
        const upload = this.uploads.find((item) => item.id === id);
        if (!upload)
            throw new NotFoundException(`Upload ${id} not found`);
        return upload;
    }
};
UploadsService = __decorate([
    Injectable()
], UploadsService);
export { UploadsService };
//# sourceMappingURL=uploads.service.js.map