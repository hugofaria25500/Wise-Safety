import { ApiError } from '@/api/api-error';
import { applyServerErrors } from './form-errors';

type Values = { name: string; email: string };

describe('applyServerErrors', () => {
  it('puts validation errors on their fields', () => {
    const setError = vi.fn();
    const error = new ApiError({
      status: 400,
      code: 'validation.failed',
      errors: [{ field: 'name', code: 'project.name.required' }],
    });

    applyServerErrors<Values>(error, setError);

    expect(setError).toHaveBeenCalledWith('name', {
      type: 'server',
      message: 'project.name.required',
    });
  });

  it('maps known business codes to a field', () => {
    const setError = vi.fn();

    applyServerErrors<Values>(
      new ApiError({ status: 409, code: 'user.emailAlreadyUsed' }),
      setError,
      { 'user.emailAlreadyUsed': 'email' },
    );

    expect(setError).toHaveBeenCalledWith(
      'email',
      { type: 'server', message: 'user.emailAlreadyUsed' },
      { shouldFocus: true },
    );
  });

  it('puts other errors on the form root', () => {
    const setError = vi.fn();

    applyServerErrors<Values>(new ApiError({ status: 500, code: 'server.error' }), setError);
    applyServerErrors<Values>(new Error('boom'), setError);

    expect(setError).toHaveBeenCalledWith('root.server', {
      type: 'server',
      message: 'server.error',
    });
    expect(setError).toHaveBeenCalledWith('root.server', { type: 'server', message: 'unknown' });
  });
});
