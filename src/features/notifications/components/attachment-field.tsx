import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { uploadAttachmentsMutation } from '../api/mutations';
import { ANNOUNCEMENT_MAX_ATTACHMENTS, ATTACHMENT_MAX_BYTES } from '../constants';
import { formatFileSize } from '../utils';

export interface AttachmentItem {
  mediaId: number;
  fileName: string;
  fileSize: number;
  url: string;
}

interface AttachmentFieldProps {
  value: AttachmentItem[];
  onChange: (value: AttachmentItem[]) => void;
  // Báo cho form biết đang tải lên, để chặn lưu
  onUploadingChange: (uploading: boolean) => void;
  invalid?: boolean;
  disabled?: boolean;
}

interface UploadingFile {
  key: string;
  fileName: string;
  fileSize: number;
}

const rejectionMessage = (rejection: FileRejection) => {
  const code = rejection.errors[0]?.code;
  if (code === 'file-too-large') return `${rejection.file.name} lớn hơn 5 MB`;
  if (code === 'file-invalid-type') return `${rejection.file.name} không phải tệp PDF`;
  return `${rejection.file.name}: ${rejection.errors[0]?.message ?? 'không hợp lệ'}`;
};

// Tệp PDF đính kèm: tải lên ngay khi chọn, thông báo chỉ giữ mã tệp
export function AttachmentField({
  value,
  onChange,
  onUploadingChange,
  invalid,
  disabled
}: AttachmentFieldProps) {
  const [uploading, setUploading] = useState<UploadingFile[]>([]);
  const uploadMutation = useMutation(uploadAttachmentsMutation);
  const remaining = ANNOUNCEMENT_MAX_ATTACHMENTS - value.length - uploading.length;

  const upload = (files: File[]) => {
    const pending = files.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      fileName: file.name,
      fileSize: file.size
    }));
    setUploading((current) => [...current, ...pending]);
    onUploadingChange(true);
    uploadMutation.mutate(files, {
      onSuccess: (media) =>
        onChange([
          ...value,
          ...media.map((item) => ({
            mediaId: item.id,
            fileName: item.fileName,
            fileSize: item.fileSize,
            url: item.secureUrl
          }))
        ]),
      onError: (error) => toast.error(getApiErrorMessage(error, 'Không tải được tệp lên')),
      onSettled: () => {
        setUploading((current) => current.filter((item) => !pending.includes(item)));
        onUploadingChange(false);
      }
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: ATTACHMENT_MAX_BYTES,
    multiple: true,
    disabled: disabled || remaining <= 0 || uploadMutation.isPending,
    onDrop: (accepted, rejections) => {
      rejections.slice(0, 3).forEach((rejection) => toast.error(rejectionMessage(rejection)));
      if (accepted.length === 0) return;
      if (accepted.length > remaining) {
        toast.warning(`Chỉ đính kèm tối đa ${ANNOUNCEMENT_MAX_ATTACHMENTS} tệp`);
      }
      const files = accepted.slice(0, Math.max(0, remaining));
      if (files.length > 0) upload(files);
    }
  });

  return (
    <div className='space-y-2'>
      <div
        {...getRootProps()}
        className={cn(
          'bg-card hover:border-primary/50 flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-5 text-center transition-colors',
          isDragActive && 'border-primary bg-primary/5',
          invalid && 'border-destructive',
          (disabled || remaining <= 0) && 'cursor-not-allowed opacity-60'
        )}
      >
        <input {...getInputProps()} aria-label='Chọn tệp PDF' />
        <Icons.upload className='text-muted-foreground size-5' aria-hidden='true' />
        <span className='text-sm font-medium'>
          {isDragActive ? 'Thả tệp vào đây' : 'Kéo thả hoặc bấm để chọn tệp PDF'}
        </span>
        <span className='text-muted-foreground text-xs'>
          Tối đa {ANNOUNCEMENT_MAX_ATTACHMENTS} tệp, mỗi tệp 5 MB
        </span>
      </div>

      {(value.length > 0 || uploading.length > 0) && (
        <ul className='space-y-1.5'>
          {value.map((file) => (
            <li
              key={file.mediaId}
              className='bg-card flex items-center gap-3 rounded-lg border px-3 py-2'
            >
              <Icons.fileTypePdf className='text-destructive size-5 shrink-0' aria-hidden='true' />
              <a
                href={file.url}
                target='_blank'
                rel='noreferrer'
                className='min-w-0 flex-1 truncate text-sm font-medium hover:underline'
              >
                {file.fileName}
              </a>
              <span className='text-muted-foreground text-xs'>{formatFileSize(file.fileSize)}</span>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='size-8'
                disabled={disabled}
                aria-label={`Bỏ tệp ${file.fileName}`}
                onClick={() => onChange(value.filter((item) => item.mediaId !== file.mediaId))}
              >
                <Icons.trash className='size-4' aria-hidden='true' />
              </Button>
            </li>
          ))}
          {uploading.map((file) => (
            <li
              key={file.key}
              className='bg-muted/40 flex items-center gap-3 rounded-lg border border-dashed px-3 py-2'
            >
              <Icons.spinner
                className='text-muted-foreground size-5 shrink-0 animate-spin'
                aria-hidden='true'
              />
              <span className='min-w-0 flex-1 truncate text-sm'>{file.fileName}</span>
              <span className='text-muted-foreground text-xs'>Đang tải lên...</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
