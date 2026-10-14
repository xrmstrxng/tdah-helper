import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { signInRequestSchema, signUpRequestSchema, type AuthSession } from '@echodump/contracts';
import type { z } from 'zod';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';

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
}
