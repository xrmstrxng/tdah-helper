import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  syncUploadRequestSchema,
  type SyncCredentials,
  type SyncUploadRequest,
  type SyncUploadResponse,
} from '@echodump/contracts';
import { CurrentUserId } from '../../shared/auth/current-user-id.decorator.js';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe.js';
import { AuthService } from '../auth/auth.service.js';
import { SyncService } from './sync.service.js';

@Controller('sync')
export class SyncController {
  constructor(
    private readonly authService: AuthService,
    private readonly syncService: SyncService,
  ) {}

  /** The device calls this whenever PowerSync asks for credentials (every few minutes). */
  @Post('token')
  @HttpCode(HttpStatus.OK)
  token(@CurrentUserId() userId: string): Promise<SyncCredentials> {
    return this.authService.issueSyncCredentials(userId);
  }

  /** Device changes from the upload queue. Each one is applied or rejected on its own. */
  @Post('upload')
  @HttpCode(HttpStatus.OK)
  upload(
    @CurrentUserId() userId: string,
    @Body(new ZodValidationPipe(syncUploadRequestSchema)) body: SyncUploadRequest,
  ): Promise<SyncUploadResponse> {
    return this.syncService.applyUpload(userId, body.operations);
  }
}
