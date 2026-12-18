import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { format, parseISO, startOfDay } from 'date-fns';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  DIALOG_FIXED_LAYOUT,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFixedFooter,
  DialogFixedHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { formatDate, formatShortDateTime } from '@/shared/utils';
import { saveAnnouncementMutation, sendAnnouncementMutation } from '../api/mutations';
import { announcementQueryOptions, announcementSummaryQueryOptions } from '../api/queries';
import type { AnnouncementDetail, SaveAnnouncementPayload } from '../api/types';
import {
  ANNOUNCEMENT_AUDIENCE,
  ANNOUNCEMENT_BODY_MAX,
  ANNOUNCEMENT_STATUS,
  ANNOUNCEMENT_TITLE_MAX,
  SCHEDULE_MIN_LEAD_MS,
  type AnnouncementAudience
} from '../constants';
import { formatCount, toVnDateTimeParts, toVnIso } from '../utils';
import { AnnouncementPreview } from './announcement-preview';
import { AttachmentField, type AttachmentItem } from './attachment-field';
import { AudiencePicker } from './audience-picker';
import { ALREADY_SENT_CODE } from './use-announcement-actions';
import { UserMultiSelect } from './user-multi-select';

const FORM_ID = 'announcement-form';

const SEND_MODE = { DRAFT: 'draft', SCHEDULE: 'schedule', NOW: 'now' } as const;
type SendMode = (typeof SEND_MODE)[keyof typeof SEND_MODE];

const SEND_MODE_LABEL: Record<SendMode, string> = {
  [SEND_MODE.DRAFT]: 'Lưu nháp',
  [SEND_MODE.SCHEDULE]: 'Hẹn giờ gửi',
  [SEND_MODE.NOW]: 'Gửi ngay'
};

// Lỗi từ server gắn vào đúng ô
const FIELD_ERROR_CODE: Record<string, keyof FormErrors> = {
  NOTIFICATION_004: 'userIds',
  NOTIFICATION_005: 'attachments',
  NOTIFICATION_006: 'schedule'
};

interface FormValues {
  title: string;
  body: string;
  audience: AnnouncementAudience;
  userIds: number[];
  attachments: AttachmentItem[];
  mode: SendMode;
  scheduleDate: string;
  scheduleTime: string;
}

type FormErrors = Partial<
  Record<'title' | 'body' | 'userIds' | 'attachments' | 'schedule', string>
>;

function initialValues(detail?: AnnouncementDetail): FormValues {
  // Mặc định hẹn 1 giờ tới, tròn phút
  const nextHour = toVnDateTimeParts(new Date(Date.now() + 60 * 60_000));
  const scheduled = detail?.scheduledAt ? toVnDateTimeParts(detail.scheduledAt) : null;
  return {
    title: detail?.title ?? '',
    body: detail?.body ?? '',
    audience: detail?.audience ?? ANNOUNCEMENT_AUDIENCE.ALL,
    userIds: detail?.targets.map((target) => target.userId) ?? [],
    attachments:
      detail?.attachments.map((file) => ({
        mediaId: file.mediaId,
        fileName: file.fileName,
        fileSize: file.fileSize,
        url: file.url
      })) ?? [],
    mode: detail?.status === ANNOUNCEMENT_STATUS.SCHEDULED ? SEND_MODE.SCHEDULE : SEND_MODE.DRAFT,
    scheduleDate: scheduled?.date ?? nextHour.date,
    scheduleTime: scheduled?.time ?? `${nextHour.time.slice(0, 2)}:00`
  };
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const title = values.title.trim();
  const body = values.body.trim();
  if (!title) errors.title = 'Nhập tiêu đề';
  else if (title.length > ANNOUNCEMENT_TITLE_MAX)
    errors.title = `Tiêu đề tối đa ${ANNOUNCEMENT_TITLE_MAX} ký tự`;
  if (!body) errors.body = 'Nhập nội dung';
  else if (body.length > ANNOUNCEMENT_BODY_MAX)
    errors.body = `Nội dung tối đa ${formatCount(ANNOUNCEMENT_BODY_MAX)} ký tự`;
  if (values.audience === ANNOUNCEMENT_AUDIENCE.USERS && values.userIds.length === 0) {
    errors.userIds = 'Chọn ít nhất một người nhận';
  }
  if (values.mode === SEND_MODE.SCHEDULE) {
    if (!values.scheduleDate || !values.scheduleTime) errors.schedule = 'Chọn ngày và giờ gửi';
    else if (
      new Date(toVnIso(values.scheduleDate, values.scheduleTime)).getTime() <
      Date.now() + SCHEDULE_MIN_LEAD_MS
    ) {
      errors.schedule = 'Giờ gửi phải sau hiện tại ít nhất 1 phút';
    }
  }
  return errors;
}

function toPayload(values: FormValues): SaveAnnouncementPayload {
  const isUsers = values.audience === ANNOUNCEMENT_AUDIENCE.USERS;
  return {
    title: values.title.trim(),
    body: values.body.trim(),
    audience: values.audience,
    userIds: isUsers ? values.userIds : undefined,
    mediaIds: values.attachments.map((file) => file.mediaId),
    scheduledAt:
      values.mode === SEND_MODE.SCHEDULE ? toVnIso(values.scheduleDate, values.scheduleTime) : null
  };
}

interface AnnouncementFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Có id là sửa, không có là soạn mới
  announcementId?: number;
}

export function AnnouncementFormDialog({
  open,
  onOpenChange,
  announcementId
}: AnnouncementFormDialogProps) {
  const detailQuery = useQuery({
    ...announcementQueryOptions(announcementId ?? 0),
    enabled: open && announcementId !== undefined
  });
  const isEdit = announcementId !== undefined;
  const isSent = detailQuery.data?.status === ANNOUNCEMENT_STATUS.SENT;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent disableOutsideClose className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-5xl')}>
        <DialogFixedHeader>
          <DialogTitle>{isEdit ? 'Sửa thông báo' : 'Soạn thông báo nội bộ'}</DialogTitle>
          <DialogDescription>
            Thông báo hiện ở tab Nội bộ trong chuông của app và báo về điện thoại của nhân viên.
          </DialogDescription>
        </DialogFixedHeader>
        {!isEdit ? (
          <AnnouncementForm key='new' onDone={() => onOpenChange(false)} />
        ) : detailQuery.isError ? (
          <DialogBody className='flex min-h-60 flex-col items-center justify-center gap-3 text-center'>
            <Icons.warning className='text-destructive size-6' aria-hidden='true' />
            <p className='text-sm font-medium'>Không tải được thông báo</p>
            <Button variant='outline' size='sm' onClick={() => detailQuery.refetch()}>
              Thử lại
            </Button>
          </DialogBody>
        ) : !detailQuery.data ? (
          <DialogBody className='grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]'>
            <div className='space-y-4'>
              <Skeleton className='h-10 w-full' />
              <Skeleton className='h-40 w-full' />
              <Skeleton className='h-24 w-full' />
            </div>
            <Skeleton className='hidden h-[480px] rounded-[2rem] md:block' />
          </DialogBody>
        ) : isSent ? (
          <DialogBody className='flex min-h-40 items-center justify-center text-sm'>
            Thông báo đã được gửi, không sửa được nữa.
          </DialogBody>
        ) : (
          <AnnouncementForm
            key={detailQuery.data.id}
            detail={detailQuery.data}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CharCount({ value, max }: { value: string; max: number }) {
  const length = value.trim().length;
  return (
    <span
      className={cn(
        'text-xs tabular-nums',
        length > max ? 'text-destructive' : 'text-muted-foreground'
      )}
    >
      {formatCount(length)}/{formatCount(max)}
    </span>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className='text-destructive text-sm'>{message}</p> : null;
}

function AnnouncementForm({ detail, onDone }: { detail?: AnnouncementDetail; onDone: () => void }) {
  const [values, setValues] = useState<FormValues>(() => initialValues(detail));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const summaryQuery = useQuery(announcementSummaryQueryOptions());
  const sizes = summaryQuery.data?.audienceSizes;

  // Mã của thông báo đã lưu: gửi ngay mà bước gửi lỗi thì lần sau sửa bản đã tạo, không tạo thêm
  const [savedId, setSavedId] = useState(detail?.id);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    // Sau lần bấm lưu đầu tiên thì kiểm lại ngay khi sửa
    if (submitted) setErrors(validate(next));
  };

  const handleError = (fallback: string) => (error: unknown) => {
    setConfirmSend(false);
    const code = getApiErrorCode(error);
    if (code === ALREADY_SENT_CODE) {
      toast.error('Thông báo đã được gửi, không sửa được nữa');
      onDone();
      return;
    }
    const message = getApiErrorMessage(error, fallback);
    const field = code ? FIELD_ERROR_CODE[code] : undefined;
    if (field) setErrors((current) => ({ ...current, [field]: message }));
    toast.error(message);
  };

  const saveMutation = useMutation(saveAnnouncementMutation);
  const sendMutation = useMutation(sendAnnouncementMutation);
  const isSaving = saveMutation.isPending || sendMutation.isPending;

  const save = (sendNow: boolean) => {
    saveMutation.mutate(
      { id: savedId, values: toPayload(values) },
      {
        onSuccess: (saved) => {
          setSavedId(saved.id);
          if (sendNow) {
            sendMutation.mutate(saved.id, {
              onSuccess: (sent) => {
                toast.success(`Đã gửi tới ${formatCount(sent.recipientCount ?? 0)} người`);
                onDone();
              },
              onError: handleError('Đã lưu nháp nhưng chưa gửi được')
            });
            return;
          }
          toast.success(
            saved.status === ANNOUNCEMENT_STATUS.SCHEDULED
              ? `Đã hẹn gửi lúc ${formatShortDateTime(saved.scheduledAt, ' · ')}`
              : 'Đã lưu nháp'
          );
          onDone();
        },
        onError: handleError('Không lưu được thông báo')
      }
    );
  };

  const audienceSize =
    values.audience === ANNOUNCEMENT_AUDIENCE.USERS
      ? values.userIds.length
      : sizes?.[values.audience];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (isUploading) {
      toast.info('Chờ tệp tải lên xong');
      return;
    }
    if (values.mode === SEND_MODE.NOW) {
      setConfirmSend(true);
      return;
    }
    save(false);
  };

  const submitLabel = SEND_MODE_LABEL[values.mode];

  const scheduleDate = values.scheduleDate ? parseISO(values.scheduleDate) : undefined;

  return (
    <>
      <DialogBody className='grid gap-6 p-0 md:grid-cols-[minmax(0,1fr)_340px] md:overflow-hidden'>
        <form
          id={FORM_ID}
          onSubmit={handleSubmit}
          noValidate
          className='min-w-0 space-y-5 px-6 py-5 md:overflow-y-auto'
        >
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='announcement-title'>
                Tiêu đề <span className='text-destructive'>*</span>
              </Label>
              <CharCount value={values.title} max={ANNOUNCEMENT_TITLE_MAX} />
            </div>
            <Input
              id='announcement-title'
              value={values.title}
              onChange={(event) => set('title', event.target.value)}
              placeholder='Ví dụ: Lịch nghỉ lễ Quốc khánh 2/9'
              aria-invalid={!!errors.title}
              disabled={isSaving}
            />
            <FieldError message={errors.title} />
          </div>

          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='announcement-body'>
                Nội dung <span className='text-destructive'>*</span>
              </Label>
              <CharCount value={values.body} max={ANNOUNCEMENT_BODY_MAX} />
            </div>
            <Textarea
              id='announcement-body'
              value={values.body}
              onChange={(event) => set('body', event.target.value)}
              placeholder='Nội dung nhân viên sẽ đọc trong app'
              aria-invalid={!!errors.body}
              disabled={isSaving}
              className='min-h-36 resize-y'
            />
            <FieldError message={errors.body} />
          </div>

          <div className='space-y-2'>
            <Label>Gửi tới</Label>
            <AudiencePicker
              value={values.audience}
              onChange={(audience) => set('audience', audience)}
              sizes={sizes}
              selectedCount={values.userIds.length}
              disabled={isSaving}
            />
            {values.audience === ANNOUNCEMENT_AUDIENCE.USERS && (
              <UserMultiSelect
                value={values.userIds}
                onChange={(userIds) => set('userIds', userIds)}
                knownTargets={detail?.targets}
                invalid={!!errors.userIds}
                disabled={isSaving}
              />
            )}
            <FieldError message={errors.userIds} />
          </div>

          <div className='space-y-2'>
            <Label>Tệp đính kèm</Label>
            <AttachmentField
              value={values.attachments}
              onChange={(attachments) => set('attachments', attachments)}
              onUploadingChange={setIsUploading}
              invalid={!!errors.attachments}
              disabled={isSaving}
            />
            <FieldError message={errors.attachments} />
          </div>

          <div className='space-y-2'>
            <Label>Cách gửi</Label>
            <ToggleGroup
              type='single'
              variant='outline'
              value={values.mode}
              onValueChange={(mode) => mode && set('mode', mode as SendMode)}
              aria-label='Cách gửi'
              className='bg-card w-full'
              disabled={isSaving}
            >
              {(Object.keys(SEND_MODE_LABEL) as SendMode[]).map((mode) => (
                <ToggleGroupItem
                  key={mode}
                  value={mode}
                  className='h-10 flex-1 gap-1.5 text-[15px]'
                >
                  {mode === SEND_MODE.DRAFT && <Icons.page className='size-4' aria-hidden='true' />}
                  {mode === SEND_MODE.SCHEDULE && (
                    <Icons.clock className='size-4' aria-hidden='true' />
                  )}
                  {mode === SEND_MODE.NOW && <Icons.send className='size-4' aria-hidden='true' />}
                  {SEND_MODE_LABEL[mode]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>

            {values.mode === SEND_MODE.SCHEDULE && (
              <div className='grid grid-cols-[minmax(0,1fr)_140px] gap-2'>
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type='button'
                      variant='outline'
                      disabled={isSaving}
                      aria-label='Ngày gửi'
                      aria-invalid={!!errors.schedule}
                      className={cn(
                        'justify-start gap-2 font-normal',
                        errors.schedule && 'border-destructive'
                      )}
                    >
                      <Icons.calendar className='size-4' aria-hidden='true' />
                      {values.scheduleDate ? formatDate(values.scheduleDate) : 'Chọn ngày'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-auto p-0' align='start'>
                    <Calendar
                      mode='single'
                      selected={scheduleDate}
                      defaultMonth={scheduleDate}
                      disabled={{ before: startOfDay(new Date()) }}
                      onSelect={(date) => {
                        if (!date) return;
                        set('scheduleDate', format(date, 'yyyy-MM-dd'));
                        setDateOpen(false);
                      }}
                    />
                  </PopoverContent>
                </Popover>
                <Input
                  type='time'
                  aria-label='Giờ gửi'
                  value={values.scheduleTime}
                  onChange={(event) => set('scheduleTime', event.target.value)}
                  aria-invalid={!!errors.schedule}
                  disabled={isSaving}
                />
              </div>
            )}
            <FieldError message={errors.schedule} />
            <p className='text-muted-foreground text-sm'>
              {values.mode === SEND_MODE.DRAFT &&
                'Chỉ lưu lại, chưa ai nhận được. Có thể sửa và gửi sau.'}
              {values.mode === SEND_MODE.SCHEDULE &&
                'Tự gửi vào giờ đã hẹn (trễ tối đa khoảng 1 phút). Người nhận được chốt lúc gửi.'}
              {values.mode === SEND_MODE.NOW &&
                `Gửi ngay tới ${audienceSize === undefined ? 'người nhận' : `khoảng ${formatCount(audienceSize)} người`}. Đã gửi thì không sửa hay thu hồi được.`}
            </p>
          </div>
        </form>

        <aside className='bg-muted/50 border-t px-6 py-5 md:overflow-y-auto md:border-t-0 md:border-l'>
          <AnnouncementPreview
            title={values.title}
            body={values.body}
            files={values.attachments.map((file) => ({
              key: String(file.mediaId),
              fileName: file.fileName,
              fileSize: file.fileSize
            }))}
          />
        </aside>
      </DialogBody>

      <DialogFixedFooter>
        <Button type='button' variant='outline' disabled={isSaving} onClick={onDone}>
          Huỷ
        </Button>
        <Button type='submit' form={FORM_ID} disabled={isSaving || isUploading}>
          {isSaving && <Spinner className='size-4' />}
          {submitLabel}
        </Button>
      </DialogFixedFooter>

      <AlertDialog open={confirmSend} onOpenChange={(next) => !isSaving && setConfirmSend(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gửi thông báo ngay?</AlertDialogTitle>
            <AlertDialogDescription>
              “{values.title.trim()}” sẽ được gửi tới{' '}
              {audienceSize === undefined
                ? 'người nhận'
                : `khoảng ${formatCount(audienceSize)} người`}{' '}
              kèm báo về điện thoại. Đã gửi thì không sửa hay thu hồi được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Xem lại</AlertDialogCancel>
            <Button disabled={isSaving} onClick={() => save(true)}>
              {isSaving && <Spinner className='size-4' />}
              Gửi ngay
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
