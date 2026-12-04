import { loginSchema, registerSchema } from './schemas';

function errorCodes(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues.map((issue) => issue.message) ?? [];
}

describe('auth schemas', () => {
  it('validates login fields with error codes', () => {
    expect(errorCodes(loginSchema.safeParse({ email: '', password: '' }))).toEqual([
      'auth.email.required',
      'auth.password.required',
    ]);
    expect(errorCodes(loginSchema.safeParse({ email: 'nope', password: 'x' }))).toEqual([
      'auth.email.invalid',
    ]);
  });

  it('requires matching passwords of 8+ characters on register', () => {
    const base = { displayName: 'Ana', email: 'ana@example.com' };

    expect(
      errorCodes(
        registerSchema.safeParse({ ...base, password: 'short', confirmPassword: 'short' }),
      ),
    ).toEqual(['auth.password.length']);
    expect(
      errorCodes(
        registerSchema.safeParse({ ...base, password: 'Password1!', confirmPassword: 'Other1!!' }),
      ),
    ).toEqual(['auth.password.mismatch']);
    expect(
      registerSchema.safeParse({ ...base, password: 'Password1!', confirmPassword: 'Password1!' })
        .success,
    ).toBe(true);
  });
});
