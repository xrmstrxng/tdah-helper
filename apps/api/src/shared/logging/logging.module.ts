import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Writable } from 'node:stream';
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
  /** `destination` replaces stdout; tests use it to inspect what gets logged. */
  static register(env: Env, destination?: Writable): DynamicModule {
    const options = {
      level: env.LOG_LEVEL,
      // assignRequestId (configure-app.ts) runs first and has already set req.id.
      genReqId: (req: IncomingMessage) => req.id,
      customProps: (req: IncomingMessage) => ({ traceId: req.id }),
      serializers: { req: serializeRequest, res: serializeResponse },
      redact: ['req.headers', 'res.headers'],
      ...(env.NODE_ENV === 'development' &&
        !destination && { transport: { target: 'pino-pretty' } }),
    };
    return {
      module: LoggingModule,
      imports: [LoggerModule.forRoot({ pinoHttp: destination ? [options, destination] : options })],
    };
  }
}
