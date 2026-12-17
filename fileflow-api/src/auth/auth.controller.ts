import { Body, Controller, HttpCode, Post, Req, Res, Get } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { Public } from './decorators/public.decorator.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import type { AuthUser } from './auth-user.js';
import type { Request, Response } from 'express';

interface Credentails {
    email:string,
    password: string
}

const REFRESH_COOKIE = 'refreshToken';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
    @Post('register')
    async register(@Body() body: Credentails, @Res({passthrough: true}) res: Response) {
        const tokens = this.authService.register(body.email, body.password);
        this.setRefreshCookie(res, (await tokens).refreshToken);

        return {accessToken: (await tokens).accessToken};
    }

    @Public()
    @Post('login')
    @HttpCode(200)
    async login(@Body() body: Credentails, @Res({passthrough: true}) res: Response) {
        const tokens = this.authService.login(body.email, body.password);
        this.setRefreshCookie(res, (await tokens).refreshToken);

        return {accessToken: (await tokens).accessToken};
    }

    @Public()
    @Post('refresh')
    @HttpCode(200)
    async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        const tokens = this.authService.refresh(req.cookies?.[REFRESH_COOKIE]);
        this.setRefreshCookie(res, (await tokens).refreshToken);

        return { accessToken: (await tokens).accessToken };
    }

    @Post('logout')
    @HttpCode(204)
    async logout(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
        this.authService.logout(user.id);
        res.clearCookie(REFRESH_COOKIE, { path: '/auth' });
    }

    @Get('me')
    me(@CurrentUser() user: AuthUser) {
        return user;
    }

    private setRefreshCookie(res: Response, refreshToken: string) {
        res.cookie(REFRESH_COOKIE, refreshToken, {
            httpOnly: true,                                      // JavaScript in the browser can't read it
            secure: process.env.NODE_ENV === 'production',       // HTTPS only in production
            sameSite: 'strict',                                  // not sent from other sites (CSRF protection)
            path: '/auth',                                       // only sent to /auth routes
            maxAge: SEVEN_DAYS_MS,
        });
    }
}
