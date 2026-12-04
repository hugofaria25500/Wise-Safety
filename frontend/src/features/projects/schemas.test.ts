import { projectFormSchema, toProjectRequest } from './schemas';

describe('project form schema', () => {
  it('requires a trimmed name and limits lengths like the backend', () => {
    const blank = projectFormSchema.safeParse({ name: '   ', description: '' });
    const tooLong = projectFormSchema.safeParse({
      name: 'x'.repeat(121),
      description: 'y'.repeat(2001),
    });

    expect(blank.error?.issues.map((i) => i.message)).toEqual(['project.name.required']);
    expect(tooLong.error?.issues.map((i) => i.message)).toEqual([
      'project.name.tooLong',
      'project.description.tooLong',
    ]);
  });

  it('sends an empty description as null', () => {
    expect(toProjectRequest({ name: 'Site', description: '' })).toEqual({
      name: 'Site',
      description: null,
    });
    expect(toProjectRequest({ name: 'Site', description: 'New' })).toEqual({
      name: 'Site',
      description: 'New',
    });
  });
});
