import { useState } from 'react';
import { useStore } from '@tanstack/react-form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { FieldDescription, FieldLabel, RequiredMark } from '@/components/ui/field';
import {
  useFieldContext,
  FormFieldSet,
  FormField,
  FormFieldError,
  createFormField
} from '@/components/ui/form-context';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

interface TextFieldProps extends Omit<
  React.ComponentProps<'input'>,
  'value' | 'onChange' | 'onBlur'
> {
  label: string;
  description?: string;
  required?: boolean;
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'number';
  showPasswordToggle?: boolean;
}

export function TextField({
  label,
  description,
  required,
  type = 'text',
  showPasswordToggle = false,
  className,
  ...inputProps
}: TextFieldProps) {
  const field = useFieldContext();
  const isTouched = useStore(field.store, (s) => s.meta.isTouched);
  const isValid = useStore(field.store, (s) => s.meta.isValid);
  const isValidating = useStore(field.store, (s) => s.meta.isValidating);
  const value = useStore(field.store, (s) => s.value) as string | number;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const hasPasswordToggle = type === 'password' && showPasswordToggle;

  return (
    <FormFieldSet>
      <FormField>
        <FieldLabel htmlFor={field.name}>
          {label}
          {required && <RequiredMark />}
        </FieldLabel>
        <div className='relative'>
          <Input
            id={field.name}
            type={hasPasswordToggle && isPasswordVisible ? 'text' : type}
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
            data-custom-password-toggle={hasPasswordToggle || undefined}
            className={cn(hasPasswordToggle && 'pr-10', className)}
            {...inputProps}
          />
          {hasPasswordToggle && (
            <Button
              type='button'
              variant='ghost'
              size='icon'
              className='absolute top-1/2 right-1 size-7 -translate-y-1/2'
              aria-label={isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              aria-pressed={isPasswordVisible}
              onClick={() => setIsPasswordVisible((visible) => !visible)}
            >
              {isPasswordVisible ? <Icons.eyeOff /> : <Icons.eye />}
            </Button>
          )}
          {isValidating && (
            <div
              className={cn(
                'absolute top-1/2 -translate-y-1/2',
                hasPasswordToggle ? 'right-10' : 'right-3'
              )}
            >
              <Spinner className='h-4 w-4' />
            </div>
          )}
        </div>
        {description && <FieldDescription>{description}</FieldDescription>}
      </FormField>
      <FormFieldError />
    </FormFieldSet>
  );
}

export const FormTextField = createFormField(TextField);
