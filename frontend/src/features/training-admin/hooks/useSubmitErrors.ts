import type { FieldValues, UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';
import { isApiError } from '@/api/api-error';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { applyServerErrors } from '@/lib/form-errors';
import { useInvalidateCatalog } from './useCatalogAdmin';

const GONE_CODES = ['resource.stale', 'category.notFound', 'module.notFound', 'lesson.notFound'];

/**
 * What a form does when the server refuses a save. Someone changed or deleted the item meanwhile:
 * reload, close and explain. Anything else shows on the form.
 */
export function useSubmitErrors<T extends FieldValues>(
  setError: UseFormSetError<T>,
  close: () => void,
) {
  const errorMessage = useErrorMessage();
  const invalidate = useInvalidateCatalog();

  return (error: unknown) => {
    if (isApiError(error) && GONE_CODES.includes(error.code)) {
      toast.error(errorMessage(error));
      void invalidate();
      close();
      return;
    }
    applyServerErrors(error, setError);
  };
}
