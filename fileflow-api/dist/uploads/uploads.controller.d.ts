import { UploadsService } from './uploads.service.js';
export declare class UploadsController {
    private readonly uploadsService;
    constructor(uploadsService: UploadsService);
    create(fileName: string): import("../generated/prisma/models.js").Prisma__UploadClient<{
        id: string;
        createdAt: Date;
        fileName: string;
        status: import("../generated/prisma/enums.js").UploadStatus;
        userId: string | null;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, {
        omit: import("../generated/prisma/internal/prismaNamespace.js").GlobalOmitConfig | undefined;
    }>;
    findAll(): import("../generated/prisma/internal/prismaNamespace.js").PrismaPromise<{
        id: string;
        createdAt: Date;
        fileName: string;
        status: import("../generated/prisma/enums.js").UploadStatus;
        userId: string | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        fileName: string;
        status: import("../generated/prisma/enums.js").UploadStatus;
        userId: string | null;
    }>;
}
