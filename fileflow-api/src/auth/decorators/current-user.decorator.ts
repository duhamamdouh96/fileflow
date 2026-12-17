import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUser } from '../auth-user.js';

// @CurrentUser() gives you the user that JwtAuthGuard put on the request
export const CurrentUser = createParamDecorator((data: unknown, context: ExecutionContext): AuthUser => {
  const request = context.switchToHttp().getRequest<Request>();
  return request.user as AuthUser;
});