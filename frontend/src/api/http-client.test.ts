import { http, HttpResponse } from 'msw';
import { useAuthStore } from '@/stores/auth-store';
import { DEMO_USER, TEST_TOKEN, db } from '@/test/msw/db';
import { server } from '@/test/msw/server';
import { ApiError } from './api-error';
import { httpClient, refreshSession } from './http-client';

const PING = '*/api/v1/ping';

function problem(status: number, code: string) {
  return HttpResponse.json({ status, code, correlationId: 'abc-123' }, { status });
}

describe('httpClient', () => {
  it('sends the access token and a correlation id', async () => {
    let received: Headers | undefined;
    server.use(
      http.get(PING, ({ request }) => {
        received = request.headers;
        return HttpResponse.json({ ok: true });
      }),
    );
    useAuthStore.setState({ status: 'authenticated', accessToken: 'abc' });

    await expect(httpClient('/api/v1/ping')).resolves.toEqual({ ok: true });

    expect(received?.get('Authorization')).toBe('Bearer abc');
    expect(received?.get('X-Correlation-Id')).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('returns undefined for empty responses', async () => {
    server.use(http.delete(PING, () => new HttpResponse(null, { status: 204 })));

    await expect(httpClient('/api/v1/ping', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('throws an ApiError carrying the backend error code', async () => {
    server.use(http.get(PING, () => problem(409, 'project.nameAlreadyExists')));

    const error = await httpClient('/api/v1/ping').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      code: 'project.nameAlreadyExists',
      correlationId: 'abc-123',
    });
  });

  it('keeps the status when the error body is not JSON', async () => {
    server.use(http.get(PING, () => new HttpResponse('Bad gateway', { status: 502 })));

    await expect(httpClient('/api/v1/ping')).rejects.toMatchObject({
      status: 502,
      code: 'server.error',
    });
  });

  it('reports an unreachable server as a network error', async () => {
    server.use(http.get(PING, () => HttpResponse.error()));

    await expect(httpClient('/api/v1/ping')).rejects.toMatchObject({
      status: 0,
      code: 'network.unavailable',
    });
  });

  it('refreshes the session after a 401 and retries the request once', async () => {
    db.state.hasRefreshCookie = true;
    let calls = 0;
    server.use(
      http.get(PING, ({ request }) => {
        calls += 1;
        return request.headers.get('Authorization') === `Bearer ${TEST_TOKEN}`
          ? HttpResponse.json({ ok: true })
          : problem(401, 'auth.unauthorized');
      }),
    );
    useAuthStore.setState({ status: 'authenticated', accessToken: 'expired-token' });

    await expect(httpClient('/api/v1/ping')).resolves.toEqual({ ok: true });

    expect(calls).toBe(2);
    expect(useAuthStore.getState().accessToken).toBe(TEST_TOKEN);
  });

  it('ends the session when the refresh fails', async () => {
    server.use(http.get(PING, () => problem(401, 'auth.unauthorized')));
    useAuthStore.setState({ status: 'authenticated', accessToken: 'expired-token' });

    await expect(httpClient('/api/v1/ping')).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', accessToken: null });
  });

  it('does not try to refresh when an auth endpoint returns 401', async () => {
    let refreshCalls = 0;
    server.use(
      http.post('*/api/v1/auth/refresh', () => {
        refreshCalls += 1;
        return problem(401, 'auth.invalidRefreshToken');
      }),
    );

    await expect(
      httpClient('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'x@example.com', password: 'wrong' }),
      }),
    ).rejects.toMatchObject({ code: 'auth.invalidCredentials' });
    expect(refreshCalls).toBe(0);
  });
});

describe('refreshSession', () => {
  it('shares one request between concurrent callers (refresh tokens are single-use)', async () => {
    let refreshCalls = 0;
    server.use(
      http.post('*/api/v1/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({
          accessToken: TEST_TOKEN,
          tokenType: 'Bearer',
          expiresIn: 900,
          user: DEMO_USER,
        });
      }),
    );

    const results = await Promise.all([refreshSession(), refreshSession(), refreshSession()]);

    expect(results).toEqual([true, true, true]);
    expect(refreshCalls).toBe(1);
    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('ends the session when the server is unreachable', async () => {
    server.use(http.post('*/api/v1/auth/refresh', () => HttpResponse.error()));

    await expect(refreshSession()).resolves.toBe(false);
    expect(useAuthStore.getState().status).toBe('anonymous');
  });
});
