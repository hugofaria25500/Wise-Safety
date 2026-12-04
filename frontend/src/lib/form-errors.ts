import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isApiError } from '@/api/api-error';

/**
 * Shows server-side errors on the form:
 * - 400 validation errors → on the matching field;
 * - known business codes (e.g. "project.nameAlreadyExists") → on the field given in `codeToField`;
 * - anything else → on the form root (`errors.root.server`).
 * Messages are error codes; the field components translate them.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  codeToField: Partial<Record<string, Path<T>>> = {},
): void {
  if (!isApiError(error)) {
    setError('root.server', { type: 'server', message: 'unknown' });
    return;
  }
  if (error.fieldErrors.length > 0) {
    for (const fieldError of error.fieldErrors) {
      setError(fieldError.field as Path<T>, { type: 'server', message: fieldError.code });
    }
    return;
  }
  const field = codeToField[error.code];
  if (field) {
    setError(field, { type: 'server', message: error.code }, { shouldFocus: true });
    return;
  }
  setError('root.server', { type: 'server', message: error.code });
}
