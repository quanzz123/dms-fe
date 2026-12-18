import { useState } from 'react';
import appIcon from '@/assets/logo/SaleOne_icon_app.png?url';
import { Icons } from '@/components/icons';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { PUSH_BODY_PREVIEW_LENGTH } from '../constants';
import { formatFileSize } from '../utils';

// Tên app trên máy nhân viên (dms-app, bản production)
const APP_NAME = 'DMS Sale';
const VIEW = { LOCK: 'lock', APP: 'app' } as const;
type PreviewView = (typeof VIEW)[keyof typeof VIEW];

export interface PreviewFile {
  key: string;
  fileName: string;
  fileSize: number;
}

interface AnnouncementPreviewProps {
  title: string;
  body: string;
  files: PreviewFile[];
}

const nowLabel = () =>
  new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(new Date());

const todayLabel = () =>
  new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(new Date());

// Xem trước thông báo như nhân viên thấy: push trên màn hình khoá và trong chuông của app
export function AnnouncementPreview({ title, body, files }: AnnouncementPreviewProps) {
  const [view, setView] = useState<PreviewView>(VIEW.LOCK);
  const shownTitle = title.trim() || 'Tiêu đề thông báo';
  const shownBody = body.trim() || 'Nội dung thông báo sẽ hiện ở đây.';
  const isEmpty = !title.trim() && !body.trim();
  const pushBody =
    shownBody.length > PUSH_BODY_PREVIEW_LENGTH
      ? `${shownBody.slice(0, PUSH_BODY_PREVIEW_LENGTH).trimEnd()}…`
      : shownBody;

  return (
    <div className='flex h-full flex-col gap-3'>
      <div className='flex items-center justify-between gap-2'>
        <span className='text-sm font-semibold'>Xem trước</span>
        <ToggleGroup
          type='single'
          variant='outline'
          size='sm'
          value={view}
          onValueChange={(value) => value && setView(value as PreviewView)}
          aria-label='Kiểu xem trước'
          className='bg-card'
        >
          <ToggleGroupItem value={VIEW.LOCK} className='px-3 text-sm'>
            Màn hình khoá
          </ToggleGroupItem>
          <ToggleGroupItem value={VIEW.APP} className='px-3 text-sm'>
            Trong app
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Khung điện thoại */}
      <div
        className={cn(
          'border-foreground/80 mx-auto flex w-full max-w-[300px] flex-1 flex-col overflow-hidden rounded-[2.25rem] border-[6px] shadow-lg',
          isEmpty && 'opacity-80'
        )}
        aria-label='Xem trước trên điện thoại'
      >
        {view === VIEW.LOCK ? (
          <div className='from-primary/90 via-primary/70 to-primary/40 flex min-h-[460px] flex-1 flex-col bg-gradient-to-b px-3 pt-8 pb-4'>
            <div className='text-primary-foreground text-center'>
              <div className='text-sm font-medium capitalize opacity-90'>{todayLabel()}</div>
              <div className='text-6xl leading-tight font-semibold tabular-nums'>{nowLabel()}</div>
            </div>
            <div className='bg-card/95 mt-8 rounded-2xl p-3 shadow-md backdrop-blur'>
              <div className='flex items-center gap-2'>
                <img src={appIcon} alt='' className='size-5 rounded-md' />
                <span className='text-muted-foreground text-xs font-medium'>{APP_NAME}</span>
                <span className='text-muted-foreground ml-auto text-xs'>bây giờ</span>
              </div>
              <div className='mt-1.5 line-clamp-1 text-sm font-semibold'>{shownTitle}</div>
              <p className='text-foreground/80 mt-0.5 line-clamp-4 text-sm leading-snug break-words'>
                {pushBody}
              </p>
            </div>
          </div>
        ) : (
          <div className='bg-background flex min-h-[460px] flex-1 flex-col'>
            <div className='bg-card flex items-center gap-2 border-b px-3 py-3'>
              <Icons.chevronLeft className='size-5' aria-hidden='true' />
              <span className='font-semibold'>Thông báo</span>
            </div>
            <div className='bg-card grid grid-cols-2 border-b text-center text-sm'>
              <span className='text-muted-foreground py-2'>Vận hành</span>
              <span className='border-primary text-primary border-b-2 py-2 font-semibold'>
                Tin tức
              </span>
            </div>
            <div className='flex-1 space-y-2 overflow-y-auto p-3'>
              <div className='bg-card rounded-xl border p-3'>
                <div className='flex items-start gap-2'>
                  <span className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full'>
                    <Icons.megaphone className='size-4' aria-hidden='true' />
                  </span>
                  <div className='min-w-0 flex-1'>
                    <div className='flex items-start gap-2'>
                      <span className='line-clamp-2 flex-1 text-sm font-semibold break-words'>
                        {shownTitle}
                      </span>
                      <span
                        className='bg-primary mt-1.5 size-2 shrink-0 rounded-full'
                        aria-label='Chưa đọc'
                      />
                    </div>
                    <span className='text-muted-foreground text-xs'>Vừa xong</span>
                    <p className='text-foreground/80 mt-2 text-sm leading-snug break-words whitespace-pre-wrap'>
                      {shownBody}
                    </p>
                    {files.length > 0 && (
                      <ul className='mt-2 space-y-1.5'>
                        {files.map((file) => (
                          <li
                            key={file.key}
                            className='bg-muted/60 flex items-center gap-2 rounded-lg px-2 py-1.5'
                          >
                            <Icons.fileTypePdf
                              className='text-destructive size-4 shrink-0'
                              aria-hidden='true'
                            />
                            <span className='min-w-0 flex-1 truncate text-xs font-medium'>
                              {file.fileName}
                            </span>
                            <span className='text-muted-foreground text-[11px]'>
                              {formatFileSize(file.fileSize)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <p className='text-muted-foreground text-center text-xs'>
        {view === VIEW.LOCK
          ? `Điện thoại chỉ hiện ${PUSH_BODY_PREVIEW_LENGTH} ký tự đầu của nội dung`
          : 'Nhân viên bấm vào thông báo để xem đủ nội dung và tệp'}
      </p>
    </div>
  );
}
