import { Icons } from '@/components/icons';
import * as React from 'react';
import Dropzone, { type DropzoneProps, type FileRejection } from 'react-dropzone';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useControllableState } from '@/hooks/use-controllable-state';
import { cn, formatBytes } from '@/lib/utils';

export interface FileUploaderProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'avatar' | 'logo' | 'banner';
  previewFit?: 'cover' | 'contain';
  previewUrl?: string | null;
  previewAlt?: string;
  /**
   * Value of the uploader.
   * @type File[]
   * @default undefined
   * @example value={files}
   */
  value?: File[];

  /**
   * Function to be called when the value changes.
   * @type React.Dispatch<React.SetStateAction<File[]>>
   * @default undefined
   * @example onValueChange={(files) => setFiles(files)}
   */
  onValueChange?: React.Dispatch<React.SetStateAction<File[]>>;

  /**
   * Function to be called when files are uploaded.
   * @type (files: File[]) => Promise<void>
   * @default undefined
   * @example onUpload={(files) => uploadFiles(files)}
   */
  onUpload?: (files: File[]) => Promise<void>;

  /**
   * Progress of the uploaded files.
   * @type Record<string, number> | undefined
   * @default undefined
   * @example progresses={{ "file1.png": 50 }}
   */
  progresses?: Record<string, number>;

  /**
   * Accepted file types for the uploader.
   * @type { [key: string]: string[]}
   * @default
   * ```ts
   * { "image/*": [] }
   * ```
   * @example accept={["image/png", "image/jpeg"]}
   */
  accept?: DropzoneProps['accept'];

  /**
   * Maximum file size for the uploader.
   * @type number | undefined
   * @default 1024 * 1024 * 2 // 2MB
   * @example maxSize={1024 * 1024 * 2} // 2MB
   */
  maxSize?: DropzoneProps['maxSize'];

  /**
   * Maximum number of files for the uploader.
   * @type number | undefined
   * @default 1
   * @example maxFiles={5}
   */
  maxFiles?: DropzoneProps['maxFiles'];

  /**
   * Whether the uploader should accept multiple files.
   * @type boolean
   * @default false
   * @example multiple
   */
  multiple?: boolean;

  /**
   * Whether the uploader is disabled.
   * @type boolean
   * @default false
   * @example disabled
   */
  disabled?: boolean;
}

export function FileUploader(props: FileUploaderProps) {
  const {
    value: valueProp,
    onValueChange,
    onUpload,
    progresses,
    accept = { 'image/*': [] },
    maxSize = 1024 * 1024 * 2,
    maxFiles = 1,
    multiple = false,
    disabled = false,
    variant = 'default',
    previewFit = 'cover',
    previewUrl,
    previewAlt,
    className,
    ...dropzoneProps
  } = props;

  const [files, setFiles] = useControllableState({
    prop: valueProp,
    onChange: onValueChange
  });

  const onDrop = React.useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      if (!multiple && maxFiles === 1 && acceptedFiles.length > 1) {
        toast.error('Chỉ có thể tải lên 1 tệp mỗi lần');
        return;
      }

      if ((files?.length ?? 0) + acceptedFiles.length > maxFiles) {
        toast.error(`Không thể tải lên quá ${maxFiles} tệp`);
        return;
      }

      const newFiles = acceptedFiles.map((file) =>
        Object.assign(file, {
          preview: URL.createObjectURL(file)
        })
      );

      const updatedFiles = files ? [...files, ...newFiles] : newFiles;

      setFiles(updatedFiles);

      if (rejectedFiles.length > 0) {
        rejectedFiles.forEach(({ file }) => {
          toast.error(`Tệp ${file.name} bị từ chối`);
        });
      }

      if (onUpload && updatedFiles.length > 0 && updatedFiles.length <= maxFiles) {
        const target = updatedFiles.length > 0 ? `${updatedFiles.length} tệp` : `tệp`;

        toast.promise(onUpload(updatedFiles), {
          loading: `Đang tải lên ${target}...`,
          success: () => {
            setFiles([]);
            return `Đã tải lên ${target}`;
          },
          error: `Không thể tải lên ${target}`
        });
      }
    },

    [files, maxFiles, multiple, onUpload, setFiles]
  );

  function onRemove(index: number) {
    if (!files) return;
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    onValueChange?.(newFiles);
  }

  // Revoke preview url when component unmounts
  React.useEffect(() => {
    return () => {
      if (!files) return;
      files.forEach((file) => {
        if (isFileWithPreview(file)) {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDisabled = disabled || (files?.length ?? 0) >= maxFiles;
  const isInlinePreview = variant !== 'default';
  const inlineFile = isInlinePreview ? files?.[0] : undefined;
  const inlinePreviewUrl =
    inlineFile && isFileWithPreview(inlineFile) ? inlineFile.preview : previewUrl;

  return (
    <div
      className={cn(
        'relative flex flex-col gap-6',
        variant === 'default' && 'overflow-hidden',
        variant === 'avatar' && 'w-fit items-center',
        variant === 'logo' && 'w-fit',
        variant === 'banner' && 'mx-auto w-full sm:max-w-xs'
      )}
    >
      <Dropzone
        onDrop={onDrop}
        accept={accept}
        maxSize={maxSize}
        maxFiles={maxFiles}
        multiple={maxFiles > 1 || multiple}
        disabled={isDisabled}
      >
        {({ getRootProps, getInputProps, isDragActive }) => (
          <div
            {...getRootProps()}
            className={cn(
              'group border-muted-foreground/25 hover:bg-muted/25 relative grid cursor-pointer place-items-center border-2 border-dashed text-center transition',
              variant === 'default' && 'h-52 w-full rounded-lg px-5 py-2.5',
              variant === 'avatar' && 'size-24 overflow-hidden rounded-lg p-0',
              variant === 'logo' && 'size-36 overflow-hidden rounded-lg p-0',
              variant === 'banner' && 'h-36 w-full overflow-hidden rounded-lg p-0',
              'ring-offset-background focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden',
              isDragActive && 'border-muted-foreground/50',
              isDisabled && variant === 'default' && 'pointer-events-none opacity-60',
              isDisabled && isInlinePreview && 'cursor-default',
              className
            )}
            {...dropzoneProps}
          >
            <input {...getInputProps()} />
            {isInlinePreview ? (
              inlinePreviewUrl ? (
                variant === 'banner' ? (
                  <div className='absolute inset-2 flex items-center justify-center overflow-hidden'>
                    <img
                      src={inlinePreviewUrl}
                      alt={inlineFile?.name ?? previewAlt ?? 'Ảnh banner xem trước'}
                      className='block max-h-full max-w-full'
                    />
                  </div>
                ) : (
                  <img
                    src={inlinePreviewUrl}
                    alt={inlineFile?.name ?? previewAlt ?? 'Ảnh xem trước'}
                    className={cn(
                      'size-full',
                      previewFit === 'contain' ? 'object-contain p-2' : 'object-cover'
                    )}
                  />
                )
              ) : (
                <div className='flex flex-col items-center gap-1.5'>
                  <Icons.upload className='text-muted-foreground size-6' aria-hidden='true' />
                  <span className='text-muted-foreground text-xs'>
                    {variant === 'banner' ? 'Chọn ảnh bìa' : 'Chọn ảnh'}
                  </span>
                </div>
              )
            ) : isDragActive ? (
              <div className='flex flex-col items-center justify-center gap-4 sm:px-5'>
                <div className='rounded-full border border-dashed p-3'>
                  <Icons.upload className='text-muted-foreground size-7' aria-hidden='true' />
                </div>
                <p className='text-muted-foreground font-medium'>Thả tệp vào đây</p>
              </div>
            ) : (
              <div className='flex flex-col items-center justify-center gap-4 sm:px-5'>
                <div className='rounded-full border border-dashed p-3'>
                  <Icons.upload className='text-muted-foreground size-7' aria-hidden='true' />
                </div>
                <div className='space-y-px'>
                  <p className='text-muted-foreground font-medium'>
                    Kéo thả tệp vào đây hoặc nhấn để chọn tệp
                  </p>
                  <p className='text-muted-foreground/70 text-sm'>
                    Bạn có thể tải lên
                    {maxFiles > 1
                      ? ` ${maxFiles === Infinity ? 'nhiều' : maxFiles}
                      tệp (tối đa ${formatBytes(maxSize)} mỗi tệp)`
                      : ` một tệp tối đa ${formatBytes(maxSize)}`}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Dropzone>
      {inlineFile ? (
        <Button
          type='button'
          variant='outline'
          size='icon'
          className='bg-background absolute -top-2 -right-2 z-10 size-7 rounded-full'
          onClick={() => onRemove(0)}
          aria-label={variant === 'banner' ? 'Xoá ảnh banner đã chọn' : 'Xoá ảnh đã chọn'}
        >
          <Icons.close className='size-3.5' />
        </Button>
      ) : null}
      {variant === 'default' && files?.length ? (
        <ScrollArea className='h-fit w-full px-3'>
          <div className='max-h-48 space-y-4'>
            {files?.map((file, index) => (
              <FileCard
                key={index}
                file={file}
                onRemove={() => onRemove(index)}
                progress={progresses?.[file.name]}
              />
            ))}
          </div>
        </ScrollArea>
      ) : null}
    </div>
  );
}

interface FileCardProps {
  file: File;
  onRemove: () => void;
  progress?: number;
}

function FileCard({ file, progress, onRemove }: FileCardProps) {
  return (
    <div className='relative flex items-center space-x-4'>
      <div className='flex flex-1 space-x-4'>
        {isFileWithPreview(file) ? (
          <img
            src={file.preview}
            alt={file.name}
            width={48}
            height={48}
            loading='lazy'
            className='aspect-square shrink-0 rounded-md object-cover'
          />
        ) : null}
        <div className='flex w-full flex-col gap-2'>
          <div className='space-y-px'>
            <p className='text-foreground/80 line-clamp-1 text-sm font-medium'>{file.name}</p>
            <p className='text-muted-foreground text-xs'>{formatBytes(file.size)}</p>
          </div>
          {progress ? <Progress value={progress} /> : null}
        </div>
      </div>
      <div className='flex items-center gap-2'>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          onClick={onRemove}
          disabled={progress !== undefined && progress < 100}
          className='size-8 rounded-full'
        >
          <Icons.close className='text-muted-foreground' />
          <span className='sr-only'>Xoá tệp</span>
        </Button>
      </div>
    </div>
  );
}

function isFileWithPreview(file: File): file is File & { preview: string } {
  return 'preview' in file && typeof file.preview === 'string';
}
