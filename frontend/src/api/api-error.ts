/** A single invalid field, as returned by the backend on 400 validation errors. */
export type FieldErrorItem = { field: string; code: string };

/** RFC 9457 Problem Details as returned by the backend (see .claude/rules/backend-api.md). */
export type ProblemDetail = {
  status: number;
  title?: string;
  detail?: string;
  code?: string;
  correlationId?: string;
  errors?: FieldErrorItem[];
};

/** Thrown by the HTTP client for every non-2xx response or network failure. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly correlationId: string | undefined;
  readonly fieldErrors: FieldErrorItem[];

  constructor(problem: ProblemDetail) {
    super(
      problem.detail ?? problem.title ?? `Request failed with status ${String(problem.status)}`,
    );
    this.name = 'ApiError';
    this.status = problem.status;
    this.code = problem.code ?? fallbackCode(problem.status);
    this.correlationId = problem.correlationId;
    this.fieldErrors = problem.errors ?? [];
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Error code when the server did not send one (e.g. a proxy error page). */
function fallbackCode(status: number): string {
  if (status === 0) return 'network.unavailable';
  if (status === 401) return 'auth.unauthorized';
  if (status === 403) return 'auth.forbidden';
  if (status === 404) return 'resource.notFound';
  if (status >= 500) return 'server.error';
  return 'request.failed';
}

/**
 * i18n key for an error, so the UI shows a translated message:
 * t(errorMessageKey(error)) → "Já tens um projeto com este nome."
 */
export function errorMessageKey(error: unknown): string {
  const code = isApiError(error) ? error.code : 'unknown';
  return `errors:${code}`;
}
