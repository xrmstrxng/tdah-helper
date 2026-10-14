import type { IncomingMessage, ServerResponse } from 'node:http';
import { Module, type DynamicModule } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import type { Env } from '../config/env.js';

// Logs never contain bodies, headers, query strings, note content or tokens.
function serializeRequest(req: IncomingMessage) {
  return { method: req.method, path: req.url?.split('?')[0] };
}

function serializeResponse(res: ServerResponse) {
  return { statusCode: res.statusCode };
}

@Module({})
export class LoggingModule {
  static register(env: Env): DynamicModule {
    return {
      module: LoggingModule,
      imports: [
        LoggerModule.forRoot({
          pinoHttp: {
            level: env.LOG_LEVEL,
            // assignRequestId (configure-app.ts) runs first and has already set req.id.
            genReqId: (req) => req.id,
            customProps: (req) => ({ traceId: req.id }),
            serializers: { req: serializeRequest, res: serializeResponse },
            redact: ['req.headers', 'res.headers'],
            ...(env.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
          },
        }),
      ],
    };
  }
}
