import { useStore } from '@tanstack/react-form';
import { FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { createFormField, FormFieldError, useFieldContext } from '@/components/ui/form-context';
import { cn } from '@/lib/utils';
import { TimePickerInput } from './time-picker-input';

interface ConfigInlineFieldProps {
  label: string;
  description?: string;
  type?: 'text' | 'number' | 'time';
  placeholder?: string;
  maxLength?: number;
  min?: number;
  unit?: string;
  className?: string;
  /** Giá trị đã lưu; khác giá trị đang nhập thì hiện nhãn "Đã sửa" */
  original?: string | number;
}

const formatValue = (value: string | number, unit?: string) =>
  unit ? `${value} ${unit}` : String(value);

// Một dòng cấu hình: nhãn + mô tả bên trái, ô nhập bên phải
function ConfigInlineFieldBase({
  label,
  description,
  type = 'text',
  unit,
  className,
  original,
  ...inputProps
}: ConfigInlineFieldProps) {
  const field = useFieldContext();
  const isTouched = useStore(field.store, (s) => s.meta.isTouched);
  const isValid = useStore(field.store, (s) => s.meta.isValid);
  const value = useStore(field.store, (s) => s.value) as string | number;

  return (
    <div
      data-invalid={(isTouched && !isValid) || undefined}
      className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6'
    >
      <div className='min-w-0 flex-1'>
        <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
      </div>
      <div className='w-full sm:w-56 sm:shrink-0'>
        {type === 'time' ? (
          <TimePickerInput
            id={field.name}
            value={String(value ?? '')}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
            aria-invalid={isTouched && !isValid}
            className={className}
          />
        ) : (
          <div className='relative'>
            <Input
              id={field.name}
              type={type}
              value={value ?? ''}
              onBlur={field.handleBlur}
              onChange={(e) => {
                if (type === 'number') {
                  const v = e.target.value;
                  field.handleChange(v === '' ? '' : parseFloat(v));
                } else {
                  field.handleChange(e.target.value);
                }
              }}
              aria-invalid={isTouched && !isValid}
              className={cn(unit && 'pr-12', className)}
              {...inputProps}
            />
            {unit && (
              <span className='text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm'>
                {unit}
              </span>
            )}
          </div>
        )}
        <FormFieldError />
        {isValid && original !== undefined && value !== original && (
          <p className='mt-1.5 text-xs text-amber-600'>
            {formatValue(original, unit)} → {formatValue(value, unit)}
          </p>
        )}
      </div>
    </div>
  );
}

export const FormConfigInlineField = createFormField(ConfigInlineFieldBase);
