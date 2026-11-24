import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  attachmentPresignRequestSchema,
  type AttachmentPresignRequest,
  type AttachmentPresignResponse,
} from '@recto/contracts';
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
}
