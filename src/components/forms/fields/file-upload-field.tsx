import { useStore } from '@tanstack/react-form';
import { FileUploader } from '@/components/file-uploader';
import { FieldDescription, FieldLabel, RequiredMark } from '@/components/ui/field';
import {
  useFieldContext,
  FormFieldSet,
  FormField,
  FormFieldError,
  createFormField
} from '@/components/ui/form-context';

interface FileUploadFieldProps {
  label: string;
  description?: string;
  required?: boolean;
  maxSize?: number;
  maxFiles?: number;
  variant?: 'default' | 'avatar' | 'logo' | 'banner';
  previewFit?: 'cover' | 'contain';
  previewUrl?: string | null;
  previewAlt?: string;
}

export function FileUploadField({
  label,
  description,
  required,
  maxSize,
  maxFiles,
  variant = 'default',
  previewFit = 'cover',
  previewUrl,
  previewAlt
}: FileUploadFieldProps) {
  const field = useFieldContext();
  const value = useStore(field.store, (s) => s.value) as File[] | undefined;
  const isMediaPreview = variant === 'logo' || variant === 'banner';

  return (
    <FormFieldSet>
      <FormField>
        {variant !== 'avatar' && (
          <FieldLabel
            htmlFor={field.name}
            className={isMediaPreview ? 'justify-center text-center' : undefined}
          >
            {label}
            {required && <RequiredMark />}
          </FieldLabel>
        )}
        <div
          className={variant === 'avatar' ? 'flex flex-col items-center gap-2' : undefined}
          onBlur={field.handleBlur}
        >
          <FileUploader
            value={value}
            onValueChange={field.handleChange}
            maxSize={maxSize}
            maxFiles={maxFiles}
            variant={variant}
            previewFit={previewFit}
            previewUrl={previewUrl}
            previewAlt={previewAlt}
          />
          {variant === 'avatar' && (
            <FieldLabel htmlFor={field.name}>
              {label}
              {required && <RequiredMark />}
            </FieldLabel>
          )}
          {variant === 'avatar' && description && (
            <FieldDescription className='text-center'>{description}</FieldDescription>
          )}
        </div>
        {variant !== 'avatar' && description && (
          <FieldDescription className={isMediaPreview ? 'text-center' : undefined}>
            {description}
          </FieldDescription>
        )}
      </FormField>
      <FormFieldError />
    </FormFieldSet>
  );
}

export const FormFileUploadField = createFormField(FileUploadField);
