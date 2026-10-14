import { Controller, Get } from '@nestjs/common';
import type { Me } from '@echodump/contracts';
import { CurrentUserId } from '../../shared/auth/current-user-id.decorator.js';
import { AuthService } from './auth.service.js';

@Controller('me')
export class MeController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  me(@CurrentUserId() userId: string): Promise<Me> {
    return this.authService.loadMe(userId);
  }
}
