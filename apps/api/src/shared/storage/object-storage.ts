import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { ENV, type Env } from '../config/env.js';

export interface PresignedUpload {
  url: string;
  headers: Record<string, string>;
  expiresAt: Date;
}

/** How long a presigned upload URL stays valid. */
const UPLOAD_URL_TTL_SECONDS = 15 * 60;
/** How long a presigned download URL stays valid; the app caches the image itself. */
const DOWNLOAD_URL_TTL_SECONDS = 60 * 60;
/** S3 accepts at most this many keys per DeleteObjects call. */
const DELETE_BATCH = 1000;

function createClient(env: Env, endpoint: string): S3Client {
  return new S3Client({
    endpoint,
    region: env.S3_REGION,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  });
}

/** S3 compatible object storage (SeaweedFS locally, R2 or S3 in production). */
@Injectable()
export class ObjectStorage implements OnApplicationShutdown {
  private readonly client: S3Client;
  /** Signs URLs with the address devices use, which can differ from the API's (Docker, LAN). */
  private readonly publicClient: S3Client;
  private readonly bucket: string;

  constructor(@Inject(ENV) env: Env) {
    this.bucket = env.S3_BUCKET;
    this.client = createClient(env, env.S3_ENDPOINT);
    this.publicClient = createClient(env, env.S3_PUBLIC_ENDPOINT ?? env.S3_ENDPOINT);
  }

  /** Resolves when the configured bucket exists and the credentials can reach it. */
  async ping(signal: AbortSignal): Promise<void> {
    await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }), { abortSignal: signal });
  }

  /**
   * A URL the device PUTs one file to. Type and length are signed, so the upload must match
   * what the API checked.
   */
  async presignUpload(
    key: string,
    contentType: string,
    contentLength: number,
    now: Date,
  ): Promise<PresignedUpload> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: contentLength,
    });
    const url = await getSignedUrl(this.publicClient, command, {
      expiresIn: UPLOAD_URL_TTL_SECONDS,
      signableHeaders: new Set(['content-type', 'content-length']),
      signingDate: now,
    });
    return {
      url,
      headers: { 'Content-Type': contentType },
      expiresAt: new Date(now.getTime() + UPLOAD_URL_TTL_SECONDS * 1000),
    };
  }

  /** A URL the device GETs one file from. */
  async presignDownload(key: string, now: Date): Promise<{ url: string; expiresAt: Date }> {
    const url = await getSignedUrl(
      this.publicClient,
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      { expiresIn: DOWNLOAD_URL_TTL_SECONDS, signingDate: now },
    );
    return { url, expiresAt: new Date(now.getTime() + DOWNLOAD_URL_TTL_SECONDS * 1000) };
  }

  /** Removes files; keys that do not exist are ignored. */
  async deleteObjects(keys: readonly string[]): Promise<void> {
    for (let start = 0; start < keys.length; start += DELETE_BATCH) {
      const batch = keys.slice(start, start + DELETE_BATCH);
      await this.client.send(
        new DeleteObjectsCommand({
          Bucket: this.bucket,
          Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: true },
        }),
      );
    }
  }

  onApplicationShutdown(): void {
    this.client.destroy();
    this.publicClient.destroy();
  }
}
