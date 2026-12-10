export interface Upload {
    id: string;
    fileName: string;
    status: 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED';
    createdAt: Date;
}
export declare class UploadsService {
    private readonly uploads;
    create(fileName: string): Upload;
    findAll(): Upload[];
    findOne(id: string): Upload;
}
