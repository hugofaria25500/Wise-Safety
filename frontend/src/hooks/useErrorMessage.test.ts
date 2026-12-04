import { renderHook } from '@testing-library/react';
import { ApiError } from '@/api/api-error';
import { useErrorMessage } from './useErrorMessage';

describe('useErrorMessage', () => {
  it('translates codes and ApiErrors, with a generic fallback', () => {
    const { result } = renderHook(() => useErrorMessage());
    const message = result.current;

    expect(message('project.name.required')).toBe('Enter a name.');
    expect(message(new ApiError({ status: 409, code: 'project.nameAlreadyExists' }))).toBe(
      'You already have a project with this name.',
    );
    expect(message('some.unknown.code')).toBe('Something went wrong. Please try again.');
    expect(message(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});
