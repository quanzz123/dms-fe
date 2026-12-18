import { useStore } from '@tanstack/react-form';
import {
  FormField,
  FormFieldError,
  FormFieldSet,
  useFieldContext
} from '@/components/ui/form-context';
import { FieldDescription, FieldLabel, RequiredMark } from '@/components/ui/field';
import { NumericInput, type NumericInputFormat } from '@/components/ui/numeric-input';

interface NumericFieldProps extends Omit<
  React.ComponentProps<typeof NumericInput>,
  'value' | 'onValueChange' | 'format'
> {
  label: string;
  description?: string;
  required?: boolean;
  format?: NumericInputFormat;
}

export function NumericField({
  label,
  description,
  required,
  format = 'integer',
  ...inputProps
}: NumericFieldProps) {
  const field = useFieldContext();
  const isTouched = useStore(field.store, (state) => state.meta.isTouched);
  const isValid = useStore(field.store, (state) => state.meta.isValid);
  const value = (useStore(field.store, (state) => state.value) as string | undefined) ?? '';

  return (
    <FormFieldSet>
      <FormField>
        <FieldLabel htmlFor={field.name}>
          {label}
          {required && <RequiredMark />}
        </FieldLabel>
        <NumericInput
          {...inputProps}
          id={field.name}
          value={value}
          format={format}
          aria-invalid={isTouched && !isValid}
          onBlur={field.handleBlur}
          onValueChange={field.handleChange}
        />
        {description && <FieldDescription>{description}</FieldDescription>}
      </FormField>
      <FormFieldError />
    </FormFieldSet>
  );
}
