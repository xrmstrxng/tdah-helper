import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler';
import {
  sessionTokenRequestSchema,
  signInRequestSchema,
  signUpRequestSchema,
  type AuthSession,
  type SessionTokenRequest,
} from '@echodump/contracts';
import type { z } from 'zod';
import { Public } from '../../shared/auth/public.decorator.js';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';

// Each route has its own counter per client IP (AUTH_RATE_LIMIT_PER_MINUTE), so a burst
// of wrong passwords gets 429 RATE_LIMITED with Retry-After.
@Public()
@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('sign-up')
  @HttpCode(HttpStatus.CREATED)
  signUp(
    @Body(new ZodValidationPipe(signUpRequestSchema))
    body: z.output<typeof signUpRequestSchema>,
  ): Promise<AuthSession> {
    return this.authService.signUp(body);
  }

  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  signIn(
    @Body(new ZodValidationPipe(signInRequestSchema))
    body: z.output<typeof signInRequestSchema>,
  ): Promise<AuthSession> {
    return this.authService.signIn(body);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(
    @Body(new ZodValidationPipe(sessionTokenRequestSchema)) body: SessionTokenRequest,
  ): Promise<AuthSession> {
    return this.authService.refresh(body.sessionToken);
  }

  @Post('sign-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  signOut(
    @Body(new ZodValidationPipe(sessionTokenRequestSchema)) body: SessionTokenRequest,
  ): Promise<void> {
    return this.authService.signOut(body.sessionToken);
  }

  /** Public keys for verifying tokens. Not rate limited: PowerSync fetches it. */
  @Get('jwks')
  @SkipThrottle()
  jwks(): Promise<unknown> {
    return this.authService.loadPublicKeys();
  }
}
