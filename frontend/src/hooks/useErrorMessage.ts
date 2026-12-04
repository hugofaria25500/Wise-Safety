import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { ParseKeys } from 'i18next';
import { isApiError } from '@/api/api-error';

/**
 * Returns a function that turns an error code ("user.emailAlreadyUsed") or an ApiError into a
 * translated message. Unknown codes fall back to a generic message.
 */
export function useErrorMessage(): (codeOrError: unknown) => string {
  const { t } = useTranslation('errors');

  return useCallback(
    (codeOrError: unknown) => {
      const code = toCode(codeOrError);
      return t(code as ParseKeys<'errors'>, { defaultValue: t('unknown') });
    },
    [t],
  );
}

function toCode(codeOrError: unknown): string {
  if (typeof codeOrError === 'string') return codeOrError;
  if (isApiError(codeOrError)) return codeOrError.code;
  return 'unknown';
}
