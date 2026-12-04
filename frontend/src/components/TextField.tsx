import { useId, type ComponentProps } from 'react';
import type { FieldError as FormFieldError } from 'react-hook-form';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useErrorMessage } from '@/hooks/useErrorMessage';

type TextFieldProps = {
  label: string;
  /** From react-hook-form: `errors.name`. Its message is an error code, translated here. */
  error?: FormFieldError;
  description?: string;
  multiline?: boolean;
} & ComponentProps<'input'> &
  Pick<ComponentProps<'textarea'>, 'rows'>;

/**
 * Label + input + hint + error, wired for accessibility (label `for`, `aria-invalid`,
 * `aria-describedby`). Use with `{...register('name')}`.
 */
export function TextField({
  label,
  error,
  description,
  multiline = false,
  id,
  rows,
  ...inputProps
}: TextFieldProps) {
  const errorMessage = useErrorMessage();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const describedBy = [description && descriptionId, error && errorId].filter(Boolean).join(' ');
  const ariaProps = {
    id: inputId,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  };

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      {multiline ? (
        <Textarea rows={rows} {...(inputProps as ComponentProps<'textarea'>)} {...ariaProps} />
      ) : (
        <Input {...inputProps} {...ariaProps} />
      )}
      {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
      {error?.message && <FieldError id={errorId}>{errorMessage(error.message)}</FieldError>}
    </Field>
  );
}
