import { z } from 'zod';

// Messages are error codes, shared with the backend and translated in the "errors" namespace.
// Limits match the backend DTOs (RegisterRequest / LoginRequest).

const email = z
  .string()
  .trim()
  .min(1, { error: 'auth.email.required' })
  .max(254, { error: 'auth.email.tooLong' })
  .pipe(z.email({ error: 'auth.email.invalid' }));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: 'auth.password.required' }),
});
export type LoginValues = z.infer<typeof loginSchema>;

/** Choosing a password when accepting an invitation. */
export const acceptInvitationSchema = z
  .object({
    password: z
      .string()
      .min(8, { error: 'auth.password.length' })
      .max(128, { error: 'auth.password.length' }),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    error: 'auth.password.mismatch',
    path: ['confirmPassword'],
  });
export type AcceptInvitationValues = z.infer<typeof acceptInvitationSchema>;

export const registerSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(1, { error: 'auth.displayName.required' })
      .max(100, { error: 'auth.displayName.tooLong' }),
    email,
    password: z
      .string()
      .min(8, { error: 'auth.password.length' })
      .max(128, { error: 'auth.password.length' }),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    error: 'auth.password.mismatch',
    path: ['confirmPassword'],
  });
export type RegisterValues = z.infer<typeof registerSchema>;
