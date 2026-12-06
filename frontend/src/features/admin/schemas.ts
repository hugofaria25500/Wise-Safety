import { z } from 'zod';
import type { InviteUserRequest } from '@/api/generated/model';

export const INVITE_LANGUAGES = ['pt-PT', 'en'] as const;

/** Value of the "no organization" option (a Select can't hold an empty string). */
export const NO_ORGANIZATION = 'none';

// Limits match the backend (InviteUserRequest). Messages are error codes translated in "errors".
export const inviteFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, { error: 'user.displayName.required' })
    .max(100, { error: 'user.displayName.tooLong' }),
  email: z
    .string()
    .trim()
    .min(1, { error: 'user.email.required' })
    .max(254, { error: 'user.email.tooLong' })
    .pipe(z.email({ error: 'user.email.invalid' })),
  organizationId: z.string(),
  language: z.enum(INVITE_LANGUAGES, { error: 'user.language.required' }),
});

export type InviteFormValues = z.infer<typeof inviteFormSchema>;

/** Form values → API body. */
export function toInviteRequest(values: InviteFormValues): InviteUserRequest {
  return {
    displayName: values.displayName,
    email: values.email,
    language: values.language,
    organizationId: values.organizationId === NO_ORGANIZATION ? null : values.organizationId,
  };
}
