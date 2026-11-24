import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { attachmentPresignRequestSchema, attachmentPresignResponseSchema } from '@recto/contracts';
import type { ZodType } from 'zod';
import { jsonContent, problemResponse } from '../../openapi/content.js';

export function registerAttachmentPaths(registry: OpenAPIRegistry, problem: ZodType): void {
  registry.registerPath({
    method: 'post',
    path: '/v1/attachments/presign',
    tags: ['attachments'],
    summary: 'A presigned URL to upload one attachment file (valid for 15 minutes)',
    request: {
      body: {
        content: jsonContent(
          attachmentPresignRequestSchema.meta({ id: 'AttachmentPresignRequest' }),
        ),
      },
    },
    responses: {
      200: {
        description: 'PUT the file to upload_url with the headers, then sync storage_key',
        content: jsonContent(
          attachmentPresignResponseSchema.meta({ id: 'AttachmentPresignResponse' }),
        ),
      },
      401: problemResponse(problem, 'UNAUTHENTICATED or SESSION_EXPIRED'),
      404: problemResponse(problem, "ATTACHMENT_NOT_FOUND: the id is someone else's attachment"),
      413: problemResponse(problem, 'ATTACHMENT_TOO_LARGE: larger than 10 MB'),
      415: problemResponse(problem, 'UNSUPPORTED_MEDIA_TYPE: not JPEG, PNG, WebP or HEIC'),
      422: problemResponse(problem, 'VALIDATION_FAILED'),
    },
  });
}
