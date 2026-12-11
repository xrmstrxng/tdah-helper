import type { TranscriptionResponse } from '@recto/contracts';
import { File, UploadType, type UploadResult } from 'expo-file-system';
import { ApiError, NETWORK_ERROR, toApiErrorCode } from '../../shared/api/api-error';
import { API_URL } from '../../shared/api/request-json';
import type { AuthSession } from '../../shared/auth/auth-session';

const codeOf = (body: string): unknown => {
  try {
    return (JSON.parse(body) as { code?: unknown }).code;
  } catch {
    return undefined;
  }
};

/**
 * Sends a recording to be transcribed and returns the text (voice capture rule 2). The file
 * goes through the native uploader, like attachments do: React Native's fetch failed on the
 * phone with a multipart body built from a file URI (found on 2026-11-26). Like
 * `requestAuthorized`, an expired access token is refreshed once.
 */
export async function transcribeRecording(
  session: AuthSession,
  uri: string,
  language: 'pt' | 'en',
): Promise<string> {
  const upload = async (accessToken: string): Promise<UploadResult> => {
    try {
      return await new File(uri).upload(`${API_URL}/v1/transcriptions`, {
        httpMethod: 'POST',
        uploadType: UploadType.MULTIPART,
        fieldName: 'audio',
        mimeType: 'audio/m4a',
        parameters: { language },
        headers: { authorization: `Bearer ${accessToken}`, accept: 'application/json' },
      });
    } catch {
      throw new ApiError(NETWORK_ERROR);
    }
  };
  let result = await upload(await session.loadAccessToken());
  if (result.status === 401 && codeOf(result.body) === 'SESSION_EXPIRED') {
    result = await upload(await session.refreshAccessToken());
  }
  if (result.status < 200 || result.status >= 300) {
    throw new ApiError(toApiErrorCode(codeOf(result.body)), result.status);
  }
  return (JSON.parse(result.body) as TranscriptionResponse).text;
}
