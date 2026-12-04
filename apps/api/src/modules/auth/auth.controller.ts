import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler';
import {
  deleteAccountRequestSchema,
  sessionTokenRequestSchema,
  signInRequestSchema,
  signUpRequestSchema,
  type AuthSession,
  type DeleteAccountRequest,
  type SessionTokenRequest,
} from '@recto/contracts';
import type { z } from 'zod';
import { Public } from '../../shared/auth/public.decorator.js';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';

// Sign-in, sign-up and delete-account each have their own counter per client IP
// (AUTH_RATE_LIMIT_PER_MINUTE), so a burst of wrong passwords gets 429 RATE_LIMITED with
// Retry-After. Refresh and sign-out
// need the session token, a long random secret nobody can guess, and run on every app start:
// limiting them would lock out people sharing one IP (a household, an office).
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
  @SkipThrottle()
  refresh(
    @Body(new ZodValidationPipe(sessionTokenRequestSchema)) body: SessionTokenRequest,
  ): Promise<AuthSession> {
    return this.authService.refresh(body.sessionToken);
  }

  @Post('sign-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  @SkipThrottle()
  signOut(
    @Body(new ZodValidationPipe(sessionTokenRequestSchema)) body: SessionTokenRequest,
  ): Promise<void> {
    return this.authService.signOut(body.sessionToken);
  }

  /** The password is checked here too, so the route is rate limited like sign-in. */
  @Post('delete-account')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteAccount(
    @Body(new ZodValidationPipe(deleteAccountRequestSchema)) body: DeleteAccountRequest,
  ): Promise<void> {
    return this.authService.deleteAccount(body.sessionToken, body.password);
  }

  /** Public keys for verifying tokens. Not rate limited: PowerSync fetches it. */
  @Get('jwks')
  @SkipThrottle()
  jwks(): Promise<unknown> {
    return this.authService.loadPublicKeys();
  }
}
