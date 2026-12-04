import { renderHook } from '@testing-library/react';
import { ApiError } from '@/api/api-error';
import { useErrorMessage } from './useErrorMessage';

describe('useErrorMessage', () => {
  it('translates codes and ApiErrors, with a generic fallback', () => {
    const { result } = renderHook(() => useErrorMessage());
    const message = result.current;

    expect(message('auth.email.required')).toBe('Enter your email.');
    expect(message(new ApiError({ status: 409, code: 'user.emailAlreadyUsed' }))).toBe(
      'An account with this email already exists.',
    );
    expect(message('some.unknown.code')).toBe('Something went wrong. Please try again.');
    expect(message(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});
