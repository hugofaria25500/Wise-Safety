import { HttpResponse } from 'msw';

/** An RFC 9457 error response, shaped like the backend's. */
export function problem(status: number, code: string, extra: Record<string, unknown> = {}) {
  return HttpResponse.json(
    { status, code, title: code, detail: code, correlationId: 'test-correlation', ...extra },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}
