import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import {
  attachmentPresignRequestSchema,
  type AttachmentDownloadResponse,
  type AttachmentPresignRequest,
  type AttachmentPresignResponse,
} from '@recto/contracts';
import { z } from 'zod';
import { CurrentUserId } from '../../shared/auth/current-user-id.decorator.js';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe.js';
import { AttachmentsService } from './attachments.service.js';

@Controller('attachments')
export class AttachmentsController {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  /** The upload queue calls this before sending a file; the URL is valid for 15 minutes. */
  @Post('presign')
  @HttpCode(HttpStatus.OK)
  presign(
    @CurrentUserId() userId: string,
    @Body(new ZodValidationPipe(attachmentPresignRequestSchema)) body: AttachmentPresignRequest,
  ): Promise<AttachmentPresignResponse> {
    return this.attachmentsService.presignUpload(userId, body, new Date());
  }

  /** Where to read an uploaded file; the URL is valid for an hour. */
  @Get(':id/download')
  download(
    @CurrentUserId() userId: string,
    @Param('id', new ZodValidationPipe(z.uuid())) id: string,
  ): Promise<AttachmentDownloadResponse> {
    return this.attachmentsService.presignDownload(userId, id, new Date());
  }
}
