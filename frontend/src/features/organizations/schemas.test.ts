import { organizationFormSchema, toOrganizationRequest } from './schemas';

describe('organizationFormSchema', () => {
  it('accepts a valid organization and trims the name', () => {
    const result = organizationFormSchema.parse({ name: '  ACME  ', type: 'COMPANY' });

    expect(toOrganizationRequest(result)).toEqual({ name: 'ACME', type: 'COMPANY' });
  });

  it('rejects an empty name and an unknown type with error codes', () => {
    const result = organizationFormSchema.safeParse({ name: '   ', type: 'SCHOOL' });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      'organization.name.required',
      'organization.type.required',
    ]);
  });

  it('rejects a name longer than 160 characters', () => {
    const result = organizationFormSchema.safeParse({ name: 'x'.repeat(161), type: 'OTHER' });

    expect(result.error?.issues[0]?.message).toBe('organization.name.tooLong');
  });
});
