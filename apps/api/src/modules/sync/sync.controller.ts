import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import type { SyncCredentials } from '@echodump/contracts';
import { CurrentUserId } from '../../shared/auth/current-user-id.decorator.js';
import { AuthService } from '../auth/auth.service.js';

@Controller('sync')
export class SyncController {
  constructor(private readonly authService: AuthService) {}

  /** The device calls this whenever PowerSync asks for credentials (every few minutes). */
  @Post('token')
  @HttpCode(HttpStatus.OK)
  token(@CurrentUserId() userId: string): Promise<SyncCredentials> {
    return this.authService.issueSyncCredentials(userId);
  }
}
