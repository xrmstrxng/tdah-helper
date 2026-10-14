import { Injectable } from '@nestjs/common';
import {
  HealthCheckService,
  HealthIndicatorService,
  type HealthCheckResult,
} from '@nestjs/terminus';
import { Database } from '../../shared/db/database.js';
import { ObjectStorage } from '../../shared/storage/object-storage.js';

const DEPENDENCY_TIMEOUT_MS = 2000;

@Injectable()
export class HealthService {
  constructor(
    private readonly health: HealthCheckService,
    private readonly indicators: HealthIndicatorService,
    private readonly database: Database,
    private readonly storage: ObjectStorage,
  ) {}

  /** The process is up and serving HTTP. Never touches dependencies. */
  checkLiveness(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }

  /** Postgres and object storage answer. Fails with 503 when either is down. */
  checkReadiness(): Promise<HealthCheckResult> {
    return this.health.check([
      () =>
        this.indicators
          .check('postgres')
          .attempt(() => this.database.ping())
          .withTimeout(DEPENDENCY_TIMEOUT_MS),
      () =>
        this.indicators
          .check('storage')
          .attempt(({ signal }) => this.storage.ping(signal))
          .withTimeout(DEPENDENCY_TIMEOUT_MS),
    ]);
  }
}
