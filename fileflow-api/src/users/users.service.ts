import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) {}

    findByEmail(email: string) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    findById(id: string) {
        return this.prisma.user.findUnique({ where: { id } });
    }

    create(email: string, passwordHash: string) {
        return this.prisma.user.create({ data: { email, passwordHash } })
    }

    async setRefreshTokenHash(id: string, refreshTokenHash: string | null) {
        return await this.prisma.user.update({ where: { id }, data: { refreshTokenHash } });
    }
}
