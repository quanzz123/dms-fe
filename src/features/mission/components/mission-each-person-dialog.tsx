import { useEffect, useRef, useState } from 'react';
import { useStore } from '@tanstack/react-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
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
import { FieldLabel, RequiredMark } from '@/components/ui/field';
import { FormField, FormFieldError, FormFieldSet } from '@/components/ui/form-context';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Textarea } from '@/components/ui/textarea';
import { useAppForm } from '@/components/ui/tanstack-form';
import { DateTimeField } from './ui/date-time-field';
import { getApiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { formatDate } from '@/shared/utils';
import { createMissionsBulkMutation } from '../api/mutations';
import { missionUserOptionsQueryOptions } from '../api/queries';
import {
  MAX_EACH_PERSON_ROWS,
  missionEachPersonFormSchema,
  type MissionEachPersonFormValues,
  type MissionEachPersonRow
} from '../schemas/mission';
import { toDueAt } from '../utils';

const FORM_ID = 'mission-each-person-form';

const createRow = (): MissionEachPersonRow => ({
  id: crypto.randomUUID(),
  assigneeUserId: undefined,
  title: '',
  content: '',
  dueDate: undefined,
  dueTime: ''
});

const getDefaultValues = (): MissionEachPersonFormValues => ({
  deadlineDate: undefined,
  deadlineTime: '',
  rows: [createRow()]
});

interface MissionEachPersonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Dialog tạo nhiệm vụ "Mỗi người một việc": hạn chung và bảng nhiều dòng, mỗi dòng một người nhận và một việc riêng.
export function MissionEachPersonDialog({ open, onOpenChange }: MissionEachPersonDialogProps) {
  // Đang gửi thì không cho đóng dialog
  const [busy, setBusy] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-3xl')}>
        <DialogFixedHeader>
          <DialogTitle>Tạo nhiệm vụ · Mỗi người một việc</DialogTitle>
          <DialogDescription>Mỗi việc giao cho một người, có thể đặt hạn riêng.</DialogDescription>
        </DialogFixedHeader>
        {/* Nội dung chỉ mount khi mở nên mỗi lần mở là một form mới */}
        <MissionEachPersonForm onDone={() => onOpenChange(false)} onBusyChange={setBusy} />
      </DialogContent>
    </Dialog>
  );
}

interface MissionEachPersonFormProps {
  onDone: () => void;
  onBusyChange: (busy: boolean) => void;
}

function MissionEachPersonForm({ onDone, onBusyChange }: MissionEachPersonFormProps) {
  const usersQuery = useQuery(missionUserOptionsQueryOptions());
  const userOptions = (usersQuery.data ?? []).map((user) => ({
    value: String(user.id),
    label: user.fullName
  }));

  // Tạo một lần: nếu tạo lại mỗi lần render thì id dòng đổi liên tục, form bị reset và lặp vô hạn
  const [defaultValues] = useState(getDefaultValues);

  const createMutation = useMutation({
    ...createMissionsBulkMutation,
    onSuccess: (_data, variables) => {
      toast.success(`Đã giao ${variables.items.length} việc`);
      onDone();
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể giao việc'))
  });

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: missionEachPersonFormSchema },
    onSubmit: async ({ value }) => {
      await createMutation.mutateAsync({
        items: value.rows.flatMap((row) => {
          // Schema đã bắt buộc chọn nhân viên; bỏ qua nếu thiếu để thu hẹp kiểu
          if (row.assigneeUserId === undefined) return [];
          // Dòng không có hạn riêng thì theo hạn chung; có ngày riêng mà thiếu giờ thì lấy giờ của hạn chung
          return [
            {
              title: row.title.trim(),
              content: row.content.trim(),
              dueAt: row.dueDate
                ? toDueAt(row.dueDate, row.dueTime || value.deadlineTime)
                : toDueAt(value.deadlineDate, value.deadlineTime),
              assigneeUserId: row.assigneeUserId
            }
          ];
        })
      });
    }
  });

  const rows = useStore(form.store, (state) => state.values.rows);
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting);
  const deadlineDate = useStore(form.store, (state) => state.values.deadlineDate);
  const deadlineTime = useStore(form.store, (state) => state.values.deadlineTime);
  // Dòng không đặt hạn riêng sẽ theo hạn chung: ô hạn riêng hiện sẵn hạn chung dạng chữ mờ
  // Ô hạn riêng trống thì hiện mờ hạn chung mà dòng đang theo
  const generalDeadlinePlaceholder = deadlineDate
    ? [formatDate(deadlineDate), deadlineTime].filter(Boolean).join(' ')
    : 'Chọn ngày giờ...';

  // Ô hạn riêng còn trống: ghi rõ đang theo hạn chung
  const rowDeadlinePlaceholder = deadlineDate
    ? `Theo chung: ${generalDeadlinePlaceholder}`
    : 'Theo hạn chung';

  const isMaxRows = rows.length >= MAX_EACH_PERSON_ROWS;

  useEffect(() => {
    onBusyChange(isSubmitting);
  }, [isSubmitting, onBusyChange]);
  // Form gỡ khỏi màn hình (dialog đóng) thì mở khoá lại
  useEffect(() => () => onBusyChange(false), [onBusyChange]);

  // Thêm/nhân bản việc thì cuộn tới việc cuối để thấy ngay
  const lastRowRef = useRef<HTMLElement>(null);
  const rowCount = useRef(rows.length);
  useEffect(() => {
    if (rows.length > rowCount.current) {
      lastRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    rowCount.current = rows.length;
  }, [rows.length]);

  // Nhân bản dòng: chèn bản sao ngay dưới dòng gốc, khoá mới để không trùng
  const duplicateRow = (index: number) =>
    form.insertFieldValue('rows', index + 1, { ...rows[index], id: crypto.randomUUID() });

  return (
    <>
      <DialogBody>
        <form.AppForm>
          <form.Form id={FORM_ID} className='space-y-5 p-0'>
            {/* Hạn chung: áp dụng cho mọi dòng, trừ dòng có hạn riêng */}
            <FormFieldSet>
              <FieldLabel>
                Hạn chung
                <RequiredMark />
              </FieldLabel>
              <div className='flex flex-wrap items-start gap-4'>
                <form.AppField name='deadlineDate'>
                  {(dateField) => (
                    <FormFieldSet className='w-64'>
                      <FormField>
                        <form.AppField name='deadlineTime'>
                          {(timeField) => (
                            <>
                              <DateTimeField
                                id={dateField.name}
                                date={dateField.state.value}
                                time={timeField.state.value}
                                onDateChange={dateField.handleChange}
                                onTimeChange={timeField.handleChange}
                                onBlur={timeField.handleBlur}
                                invalid={
                                  !dateField.state.meta.isValid || !timeField.state.meta.isValid
                                }
                              />
                              {/* Lỗi của giờ; lỗi của ngày ở dưới */}
                              <FormFieldError />
                            </>
                          )}
                        </form.AppField>
                      </FormField>
                      <FormFieldError />
                    </FormFieldSet>
                  )}
                </form.AppField>

                <p className='text-muted-foreground self-center text-sm'>
                  Áp dụng cho mọi việc không đặt hạn riêng.
                </p>
              </div>
            </FormFieldSet>

            {/* Mỗi việc một khối dọc: không phải cuộn ngang, ô chọn nhân viên đủ rộng */}
            <div className='space-y-3'>
              {rows.map((row, index) => (
                <section
                  key={row.id}
                  ref={index === rows.length - 1 ? lastRowRef : undefined}
                  aria-label={`Việc ${index + 1}`}
                  className='space-y-3 rounded-lg border p-3'
                >
                  <div className='flex items-center justify-between gap-3'>
                    <h4 className='text-sm font-semibold'>Việc {index + 1}</h4>
                    <div className='flex items-center gap-1'>
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        className='h-8'
                        disabled={isMaxRows}
                        onClick={() => duplicateRow(index)}
                      >
                        <Icons.add className='size-4' /> Nhân bản
                      </Button>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='hover:text-destructive size-8'
                        disabled={rows.length === 1}
                        title='Xoá việc'
                        aria-label={`Xoá việc ${index + 1}`}
                        onClick={() => form.removeFieldValue('rows', index)}
                      >
                        <Icons.trash className='size-4' />
                      </Button>
                    </div>
                  </div>

                  {/* Một hàng 3 cột: nhân viên · tiêu đề · hạn riêng; nội dung trải hết bên dưới */}
                  <div className='grid gap-3 sm:grid-cols-3'>
                    <form.AppField name={`rows[${index}].assigneeUserId`}>
                      {(field) => (
                        <FormFieldSet>
                          <FormField>
                            <FieldLabel>
                              Nhân viên
                              <RequiredMark />
                            </FieldLabel>
                            <SearchableSelect
                              options={userOptions}
                              value={
                                field.state.value === undefined
                                  ? undefined
                                  : String(field.state.value)
                              }
                              onValueChange={(value) =>
                                field.handleChange(value ? Number(value) : undefined)
                              }
                              placeholder='Chọn nhân viên'
                              searchPlaceholder='Tìm nhân viên...'
                              aria-label={`Nhân viên việc ${index + 1}`}
                              className={cn(
                                'w-full',
                                !field.state.meta.isValid && 'border-destructive'
                              )}
                            />
                          </FormField>
                          <FormFieldError />
                        </FormFieldSet>
                      )}
                    </form.AppField>

                    <form.AppField name={`rows[${index}].title`}>
                      {(field) => (
                        <FormFieldSet>
                          <FormField>
                            <FieldLabel htmlFor={field.name}>
                              Tiêu đề
                              <RequiredMark />
                            </FieldLabel>
                            <Input
                              id={field.name}
                              value={field.state.value}
                              onChange={(event) => field.handleChange(event.target.value)}
                              onBlur={field.handleBlur}
                              placeholder='Nhập tiêu đề'
                              maxLength={255}
                              aria-invalid={!field.state.meta.isValid}
                            />
                          </FormField>
                          <FormFieldError />
                        </FormFieldSet>
                      )}
                    </form.AppField>

                    {/* Hạn riêng: bỏ trống thì theo hạn chung (hiện mờ trong ô); xoá bằng nút Xoá trong ô */}
                    <form.AppField name={`rows[${index}].dueDate`}>
                      {(dateField) => (
                        <FormFieldSet>
                          <FormField>
                            <FieldLabel htmlFor={dateField.name}>Hạn riêng</FieldLabel>
                            <form.AppField name={`rows[${index}].dueTime`}>
                              {(timeField) => (
                                <DateTimeField
                                  id={dateField.name}
                                  date={dateField.state.value}
                                  time={timeField.state.value}
                                  onDateChange={dateField.handleChange}
                                  onTimeChange={timeField.handleChange}
                                  onBlur={timeField.handleBlur}
                                  placeholder={rowDeadlinePlaceholder}
                                  invalid={
                                    !dateField.state.meta.isValid || !timeField.state.meta.isValid
                                  }
                                />
                              )}
                            </form.AppField>
                          </FormField>
                          <FormFieldError />
                        </FormFieldSet>
                      )}
                    </form.AppField>

                    <form.AppField name={`rows[${index}].content`}>
                      {(field) => (
                        <FormFieldSet className='sm:col-span-3'>
                          <FormField>
                            <FieldLabel htmlFor={field.name}>
                              Nội dung
                              <RequiredMark />
                            </FieldLabel>
                            <Textarea
                              id={field.name}
                              value={field.state.value}
                              onChange={(event) => field.handleChange(event.target.value)}
                              onBlur={field.handleBlur}
                              placeholder='Nhập nội dung'
                              rows={2}
                              aria-invalid={!field.state.meta.isValid}
                              className='min-h-16 resize-y'
                            />
                          </FormField>
                          <FormFieldError />
                        </FormFieldSet>
                      )}
                    </form.AppField>
                  </div>
                </section>
              ))}
            </div>
          </form.Form>
        </form.AppForm>
      </DialogBody>

      {/* Chân dialog: thêm dòng và số dòng bên trái, Huỷ và giao việc bên phải */}
      <DialogFixedFooter className='flex-wrap items-center justify-between'>
        <div className='flex items-center gap-3'>
          <Button
            type='button'
            variant='outline'
            disabled={isMaxRows || isSubmitting}
            onClick={() => form.pushFieldValue('rows', createRow())}
          >
            <Icons.add className='size-4' /> Thêm việc
          </Button>
          <span className='text-muted-foreground text-sm'>
            {rows.length} / {MAX_EACH_PERSON_ROWS} việc
          </span>
        </div>
        <div className='flex items-center gap-2'>
          <Button type='button' variant='outline' disabled={isSubmitting} onClick={onDone}>
            Huỷ
          </Button>
          <Button type='submit' form={FORM_ID} isLoading={isSubmitting}>
            Giao {rows.length} việc
          </Button>
        </div>
      </DialogFixedFooter>
    </>
  );
}
