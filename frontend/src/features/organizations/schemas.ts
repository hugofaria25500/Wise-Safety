import { z } from 'zod';
import type { CreateOrganizationRequest, OrganizationResponseType } from '@/api/generated/model';

export const ORGANIZATION_TYPES = [
  'COMPANY',
  'UNIVERSITY',
  'OTHER',
] as const satisfies readonly OrganizationResponseType[];

// Limits match the backend (organizations.name varchar(160)).
// Messages are error codes translated in the "errors" namespace.
export const organizationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'organization.name.required' })
    .max(160, { error: 'organization.name.tooLong' }),
  type: z.enum(ORGANIZATION_TYPES, { error: 'organization.type.required' }),
});

export type OrganizationFormValues = z.infer<typeof organizationFormSchema>;

/** Form values → API body. */
export function toOrganizationRequest(values: OrganizationFormValues): CreateOrganizationRequest {
  return { name: values.name, type: values.type };
}
