import { z } from 'zod';
import type { CreateProjectRequest } from '@/api/generated/model';

// Limits match the backend (projects.name varchar(120), description varchar(2000)).
// Messages are error codes translated in the "errors" namespace.
export const projectFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'project.name.required' })
    .max(120, { error: 'project.name.tooLong' }),
  description: z.string().trim().max(2000, { error: 'project.description.tooLong' }),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

/** Form values → API body. An empty description is sent as null. */
export function toProjectRequest(values: ProjectFormValues): CreateProjectRequest {
  return { name: values.name, description: values.description || null };
}
