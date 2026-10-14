import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppError } from '@echodump/contracts';
import type { IncomingMessage } from 'node:http';
import type { AuthenticatedRequest } from '../../shared/auth/current-user-id.decorator.js';
import { IS_PUBLIC_KEY } from '../../shared/auth/public.decorator.js';
import { AccessTokenVerifier } from './access-token-verifier.js';

export function getBearerToken(authorization: string | undefined): string | undefined {
  const [scheme, token] = authorization?.split(' ') ?? [];
  return scheme?.toLowerCase() === 'bearer' && token ? token : undefined;
}

/** Global guard: every route needs a valid access token unless it is marked @Public(). */
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly verifier: AccessTokenVerifier,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<IncomingMessage & AuthenticatedRequest>();
    const token = getBearerToken(request.headers.authorization);
    if (!token) throw new AppError('UNAUTHENTICATED');
    request.userId = await this.verifier.verify(token);
    return true;
  }
}
