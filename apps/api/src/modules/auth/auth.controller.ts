import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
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

@Public()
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
}
