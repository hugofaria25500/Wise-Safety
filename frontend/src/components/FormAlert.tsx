import { AlertCircleIcon } from 'lucide-react';
import { useErrorMessage } from '@/hooks/useErrorMessage';

/** Form-level error (not tied to one field), e.g. "Wrong email or password". */
export function FormAlert({ code }: { code: string | undefined }) {
  const errorMessage = useErrorMessage();
  if (!code) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      <AlertCircleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{errorMessage(code)}</p>
    </div>
  );
}
