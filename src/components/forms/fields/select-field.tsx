import { useStore } from '@tanstack/react-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { FieldDescription, FieldLabel, RequiredMark } from '@/components/ui/field';
import {
  useFieldContext,
  FormFieldSet,
  FormField,
  FormFieldError,
  createFormField
} from '@/components/ui/form-context';

type Option = { value: string | number; label: string };

interface SelectFieldProps {
  label: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  options: Option[];
  placeholder?: string;
}

export function SelectField({
  label,
  description,
  required,
  disabled = false,
  options,
  placeholder = 'Select an option'
}: SelectFieldProps) {
  const field = useFieldContext();
  const isTouched = useStore(field.store, (s) => s.meta.isTouched);
  const isValid = useStore(field.store, (s) => s.meta.isValid);
  const value = useStore(field.store, (s) => s.value) as string | number;
  const hasSelection = value !== 0 && value !== '' && value != null;
  const selectedOption = hasSelection
    ? options.find((option) => option.value === value)
    : undefined;
  const stringValue = hasSelection ? String(value) : '';

  return (
    <FormFieldSet>
      <FormField>
        <FieldLabel htmlFor={field.name}>
          {label}
          {required && <RequiredMark />}
        </FieldLabel>
        <Select
          disabled={disabled}
          value={stringValue}
          onValueChange={(nextValue) => {
            // Radix can fire this with '' on its own when the controlled `value` prop changes
            // to something that isn't a currently-mounted SelectItem (e.g. right after an
            // external form.setFieldValue call while the popover is closed, so SelectContent's
            // items haven't rendered yet). None of our selects treat '' as a real value — ignore
            // it instead of clobbering the field back to empty.
            if (!nextValue) return;
            const selected = options.find((option) => String(option.value) === nextValue);
            field.handleChange(selected?.value ?? nextValue);
          }}
          onOpenChange={(open) => {
            if (!open) field.handleBlur();
          }}
        >
          <SelectTrigger
            id={field.name}
            aria-invalid={isTouched && !isValid}
            className='disabled:bg-muted-foreground/15 disabled:border-muted-foreground/20 disabled:text-muted-foreground disabled:opacity-100'
          >
            <SelectValue placeholder={placeholder}>{selectedOption?.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {options.length ? (
              options.map((opt) => (
                <SelectItem key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </SelectItem>
              ))
            ) : (
              <div className='text-muted-foreground px-2 py-2 text-sm'>Không có dữ liệu</div>
            )}
          </SelectContent>
        </Select>
        {description && <FieldDescription>{description}</FieldDescription>}
      </FormField>
      <FormFieldError />
    </FormFieldSet>
  );
}

export const FormSelectField = createFormField(SelectField);
