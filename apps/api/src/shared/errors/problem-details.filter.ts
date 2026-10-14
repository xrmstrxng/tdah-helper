import { randomUUID } from 'node:crypto';
import { Catch, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import { PROBLEM_JSON_CONTENT_TYPE } from '@echodump/contracts';
import type { Request, Response } from 'express';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { toProblemDetails } from './to-problem-details.js';

/** Every error leaves the API as `application/problem+json` (see docs/architecture/errors.md). */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  constructor(@InjectPinoLogger(ProblemDetailsFilter.name) private readonly logger: PinoLogger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    // assignRequestId always sets a string; pino types also allow numbers and objects.
    const traceId = typeof req.id === 'string' ? req.id : randomUUID();
    // The query string may hold values that must not be echoed or logged.
    const instance = req.originalUrl.split('?')[0] ?? '/';
    const problem = toProblemDetails(exception, { instance, traceId });

    if (problem.status >= 500) {
      this.logger.error({ err: exception, code: problem.code }, 'request failed');
    } else {
      this.logger.warn({ code: problem.code, status: problem.status }, 'request rejected');
    }

    res.status(problem.status).type(PROBLEM_JSON_CONTENT_TYPE).send(JSON.stringify(problem));
  }
}
