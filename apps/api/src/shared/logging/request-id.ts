import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const REQUEST_ID_HEADER = 'x-request-id';

// Client supplied IDs are echoed into logs, so only short, plain tokens are trusted.
const SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{1,128}$/;

export function getRequestIdFromHeader(header: string | string[] | undefined): string {
  return typeof header === 'string' && SAFE_REQUEST_ID.test(header) ? header : randomUUID();
}

/**
 * Express middleware that gives every request an ID (`req.id`), reused as the `traceId` in
 * logs and Problem Details, and echoed back in the `x-request-id` response header.
 */
export function assignRequestId(
  req: IncomingMessage & { id?: string },
  res: ServerResponse,
  next: () => void,
): void {
  const id = getRequestIdFromHeader(req.headers[REQUEST_ID_HEADER]);
  req.id = id;
  res.setHeader(REQUEST_ID_HEADER, id);
  next();
}
