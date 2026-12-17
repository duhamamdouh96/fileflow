import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { UsersService } from '../users/users.service.js';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

interface RefreshTokenPayload {
  sub: string;
}

const PASSWORD_SALT_ROUNDS = 12;

// Refresh tokens are long random strings, so a fast SHA-256 hash is enough (and bcrypt cuts input at 72 bytes)
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(email: string, password: string): Promise<Tokens> {
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) throw new ConflictException('Email already registered');   // 409

    const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
    const user = await this.usersService.create(email, passwordHash);
    return this.issueTokens(user.id, user.email);
  }

  async login(email: string, password: string): Promise<Tokens> {
    const user = await this.usersService.findByEmail(email);
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');   // same message for both: don't reveal which
    }
    return this.issueTokens(user.id, user.email);
  }

  async refresh(refreshToken: string | undefined): Promise<Tokens> {
    if (!refreshToken) throw new UnauthorizedException('Missing refresh token');

    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user?.refreshTokenHash) throw new UnauthorizedException('Session ended, please log in again');

    const storedHash = Buffer.from(user.refreshTokenHash);
    const receivedHash = Buffer.from(hashToken(refreshToken));
    if (!timingSafeEqual(storedHash, receivedHash)) {
      // An OLD refresh token was used: maybe stolen. End the session for safety.
      await this.usersService.setRefreshTokenHash(user.id, null);
      throw new UnauthorizedException('Refresh token reuse detected, please log in again');
    }

    return this.issueTokens(user.id, user.email);   // rotation: a NEW pair every time
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.setRefreshTokenHash(userId, null);
  }

  private async issueTokens(userId: string, email: string): Promise<Tokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync({ sub: userId, email }, { expiresIn: '15m' }),
      this.jwtService.signAsync(
        { sub: userId },
        { secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'), expiresIn: '7d', jwtid: randomUUID() },   // jwtid: every token is unique
      ),
    ]);
    await this.usersService.setRefreshTokenHash(userId, hashToken(refreshToken));   // store only a hash
    return { accessToken, refreshToken };
  }
}