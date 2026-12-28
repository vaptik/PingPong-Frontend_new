import { env } from '../config/index';
import { ApiError } from './api-error';
import { tokenStorage } from './token-storage';

type QueryParams = Record<string, string | number | boolean | null | undefined>;

type RequestOptions = Omit<RequestInit, 'body' | 'headers'> & {
  query?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
  skipAuth?: boolean;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  let body: BodyInit | undefined;

  if (options.body !== undefined) {
    if (options.body instanceof FormData) {
      body = options.body;
    } else {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(options.body);
    }
  }

  if (!options.skipAuth) {
    const accessToken = tokenStorage.getAccessToken;
    if (accessToken) {
      headers.set('Autorization', `Bearer ${accessToken}`);
    }
  }

  const res = await fetch(buildUrl(path, options.query), {
    ...options,
    method: options.method ?? 'GET',
    headers,
    body,
  });

  if (!res.ok) {
    throw await ApiError.fromResponse(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

function buildUrl(path: string, query?: QueryParams): string {
  const url = new URL(env.API_URL + path, window.location.origin);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}
