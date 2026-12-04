import type { AuthResponse } from '@/api/generated/model';
import { useAuthStore } from '@/stores/auth-store';
import { ApiError, type ProblemDetail } from './api-error';

const BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';
const AUTH_PATH = '/api/v1/auth/';
const REFRESH_PATH = '/api/v1/auth/refresh';

/**
 * The one function every API call goes through (the generated client uses it as its "mutator").
 * It:
 * 1. adds the access token and a correlation id to every request;
 * 2. on 401, refreshes the session once and retries the request;
 * 3. turns any error response into an {@link ApiError} with the backend's error code.
 */
export async function httpClient<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await send(url, init);

  if (response.status === 401 && !url.startsWith(AUTH_PATH)) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return parse<T>(await send(url, init));
    }
  }
  return parse<T>(response);
}

let refreshInFlight: Promise<boolean> | null = null;

/**
 * Gets a new access token using the httpOnly refresh cookie. Returns whether it worked.
 *
 * Single-flight: concurrent callers share ONE request. This matters because a refresh token
 * can be used only once — two parallel refreshes would look like token theft to the backend
 * and end the session (see ADR 0002).
 */
export function refreshSession(): Promise<boolean> {
  refreshInFlight ??= doRefresh().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function doRefresh(): Promise<boolean> {
  const { setSession, clearSession } = useAuthStore.getState();
  try {
    const response = await fetch(BASE_URL + REFRESH_PATH, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-Correlation-Id': crypto.randomUUID() },
    });
    if (!response.ok) {
      clearSession();
      return false;
    }
    setSession((await response.json()) as AuthResponse);
    return true;
  } catch {
    clearSession();
    return false;
  }
}

async function send(url: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = useAuthStore.getState().accessToken;
  if (token) headers.set('Authorization', `Bearer ${token}`);
  headers.set('X-Correlation-Id', crypto.randomUUID());

  try {
    return await fetch(BASE_URL + url, { ...init, headers, credentials: 'same-origin' });
  } catch {
    // fetch only throws when the server can't be reached at all.
    throw new ApiError({ status: 0 });
  }
}

async function parse<T>(response: Response): Promise<T> {
  if (response.ok) {
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }
  let problem: ProblemDetail = { status: response.status };
  try {
    problem = { ...((await response.json()) as ProblemDetail), status: response.status };
  } catch {
    // Not a Problem Details body (e.g. proxy error page): keep the status only.
  }
  throw new ApiError(problem);
}

/** Tells the generated hooks that errors are always {@link ApiError} (orval convention). */
export type ErrorType<_Error> = ApiError;
