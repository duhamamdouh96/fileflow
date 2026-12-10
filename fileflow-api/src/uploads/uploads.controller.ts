import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UploadsService } from './uploads.service.js';

@Controller('uploads')                                  // every route here starts with /uploads
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}   // injected by NestJS

  @Post()                                               // POST /uploads
  create(@Body('fileName') fileName: string) {
    return this.uploadsService.create(fileName);
  }

  @Get()                                                // GET /uploads
  findAll() {
    return this.uploadsService.findAll();
  }

  @Get(':id')                                           // GET /uploads/:id
  findOne(@Param('id') id: string) {
    return this.uploadsService.findOne(id);
  }
}