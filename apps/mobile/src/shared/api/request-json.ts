import { ApiError, NETWORK_ERROR, toApiErrorCode } from './api-error';

// Android emulators reach the host machine at 10.0.2.2; set EXPO_PUBLIC_API_URL for devices.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  accessToken?: string;
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const problem = (await response.json()) as { code?: unknown };
    return new ApiError(toApiErrorCode(problem.code), response.status);
  } catch {
    return new ApiError(
      response.status >= 500 ? 'INTERNAL_ERROR' : 'MALFORMED_REQUEST',
      response.status,
    );
  }
}

/** Calls the API and returns the parsed body, or throws ApiError with a translatable code. */
export async function requestJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' };
  const isForm = options.body instanceof FormData;
  // fetch sets the multipart boundary itself.
  if (options.body !== undefined && !isForm) headers['content-type'] = 'application/json';
  if (options.accessToken) headers.authorization = `Bearer ${options.accessToken}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      ...(options.body !== undefined && {
        body: isForm ? (options.body as FormData) : JSON.stringify(options.body),
      }),
    });
  } catch {
    throw new ApiError(NETWORK_ERROR);
  }

  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
