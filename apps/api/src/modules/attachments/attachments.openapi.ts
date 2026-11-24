import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  attachmentDownloadResponseSchema,
  attachmentPresignRequestSchema,
  attachmentPresignResponseSchema,
} from '@recto/contracts';
import { z } from 'zod';
import { jsonContent, problemResponse } from '../../openapi/content.js';

export function registerAttachmentPaths(registry: OpenAPIRegistry, problem: z.ZodType): void {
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

  registry.registerPath({
    method: 'get',
    path: '/v1/attachments/{id}/download',
    tags: ['attachments'],
    summary: 'A presigned URL to read one uploaded attachment file (valid for an hour)',
    request: { params: z.object({ id: z.uuid() }) },
    responses: {
      200: {
        description: 'GET the file from url',
        content: jsonContent(
          attachmentDownloadResponseSchema.meta({ id: 'AttachmentDownloadResponse' }),
        ),
      },
      401: problemResponse(problem, 'UNAUTHENTICATED or SESSION_EXPIRED'),
      404: problemResponse(
        problem,
        "ATTACHMENT_NOT_FOUND: missing, trashed, not uploaded yet or someone else's",
      ),
    },
  });
}
