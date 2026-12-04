import { ApiError, errorMessageKey, isApiError } from './api-error';

describe('ApiError', () => {
  it.each([
    [0, 'network.unavailable'],
    [401, 'auth.unauthorized'],
    [403, 'auth.forbidden'],
    [404, 'resource.notFound'],
    [500, 'server.error'],
    [418, 'request.failed'],
  ])('uses a fallback code for status %i without a code', (status, code) => {
    expect(new ApiError({ status }).code).toBe(code);
  });

  it('builds the i18n key from the code', () => {
    expect(errorMessageKey(new ApiError({ status: 404, code: 'user.emailAlreadyUsed' }))).toBe(
      'errors:user.emailAlreadyUsed',
    );
    expect(errorMessageKey(new Error('boom'))).toBe('errors:unknown');
  });

  it('recognizes API errors', () => {
    expect(isApiError(new ApiError({ status: 400 }))).toBe(true);
    expect(isApiError(new Error('x'))).toBe(false);
  });
});
