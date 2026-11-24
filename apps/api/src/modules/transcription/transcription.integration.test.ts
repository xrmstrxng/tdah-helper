import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';
import { WhisperClient } from './whisper-client.js';

describe('transcriptions (Postgres)', () => {
  let harness: IntegrationApp;
  let token = '';

  function transcribe(audio: Buffer, contentType: string, language = 'pt') {
    return request(harness.server)
      .post('/v1/transcriptions')
      .set('authorization', `Bearer ${token}`)
      .field('language', language)
      .attach('audio', audio, { filename: 'recording.m4a', contentType });
  }

  beforeAll(async () => {
    // No TRANSCRIPTION_URL: the Whisper client is replaced per test.
    harness = await createIntegrationApp();
    const signUp = await request(harness.server).post('/v1/auth/sign-up').send({
      name: 'Ana',
      email: 'ana@example.com',
      password: 'correct horse battery',
      timezone: 'America/Sao_Paulo',
      locale: 'pt-BR',
    });
    token = (signUp.body as { accessToken: string }).accessToken;
  }, 180_000);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await harness.close();
  });

  it('returns what was said, trimmed (voice capture rule 2)', async () => {
    const whisper = harness.app.get(WhisperClient);
    const spy = vi.spyOn(whisper, 'transcribe').mockResolvedValue('  consulta amanhã 9h ');
    const response = await transcribe(Buffer.from('fake audio'), 'audio/m4a');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ text: 'consulta amanhã 9h' });
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ mimeType: 'audio/m4a' }), 'pt');
  });

  it('answers TRANSCRIPTION_UNAVAILABLE when no Whisper service is configured', async () => {
    const response = await transcribe(Buffer.from('fake audio'), 'audio/m4a');
    expect(response.status).toBe(503);
    expect((response.body as { code: string }).code).toBe('TRANSCRIPTION_UNAVAILABLE');
  });

  it('refuses files that are not audio and unknown languages', async () => {
    const image = await transcribe(Buffer.from('fake'), 'image/png');
    expect((image.body as { code: string }).code).toBe('UNSUPPORTED_MEDIA_TYPE');
    const language = await transcribe(Buffer.from('fake'), 'audio/m4a', 'fr');
    expect((language.body as { code: string }).code).toBe('VALIDATION_FAILED');
  });

  it('refuses recordings over 10 MB before transcribing them (rule 3)', async () => {
    const whisper = harness.app.get(WhisperClient);
    const spy = vi.spyOn(whisper, 'transcribe');
    const response = await transcribe(Buffer.alloc(10 * 1024 * 1024 + 1), 'audio/m4a');
    expect(response.status).toBe(413);
    expect((response.body as { code: string }).code).toBe('PAYLOAD_TOO_LARGE');
    expect(spy).not.toHaveBeenCalled();
  });
});
