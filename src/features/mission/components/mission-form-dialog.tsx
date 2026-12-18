import { useEffect, useState } from 'react';
import { useStore } from '@tanstack/react-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { addHours, format, parseISO, startOfDay } from 'date-fns';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { MISSION_STATUS } from '@/constants';
import { getApiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { formatTime } from '@/shared/utils';
import { createMissionMutation, updateMissionMutation } from '../api/mutations';
import { missionQueryOptions, missionUserOptionsQueryOptions } from '../api/queries';
import type { MissionDetail } from '../api/types';
import { getMissionEditFormSchema, type MissionEditFormValues } from '../schemas/mission';
import { toDueAt } from '../utils';
import { DateTimeField } from './ui/date-time-field';
import { MissionAssigneeCard } from './ui/mission-assignee-card';
import { MissionAssigneePicker } from './ui/mission-assignee-picker';
import { MissionSelectedAssignees } from './ui/mission-selected-assignees';

const FORM_ID = 'mission-form';

interface MissionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Có missionId là sửa nhiệm vụ, không có là tạo mới
  missionId?: number;
}

// Dialog tạo/sửa nhiệm vụ "Một việc cho nhiều người": tiêu đề, nội dung, hạn, người nhận
export function MissionFormDialog({ open, onOpenChange, missionId }: MissionFormDialogProps) {
  const isEdit = missionId !== undefined;
  // Đang gửi thì không cho đóng dialog
  const [busy, setBusy] = useState(false);
  const detailQuery = useQuery({
    ...missionQueryOptions(missionId ?? 0),
    enabled: open && isEdit
  });

  const close = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent
        disableOutsideClose
        className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-2xl lg:max-w-5xl')}
      >
        <DialogFixedHeader>
          <DialogTitle>{isEdit ? 'Sửa nhiệm vụ' : 'Tạo nhiệm vụ'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Người đã hoàn thành không bỏ ra khỏi nhiệm vụ được.'
              : 'Cùng một nội dung, giao cho một hoặc nhiều người.'}
          </DialogDescription>
        </DialogFixedHeader>

        {!isEdit ? (
          <MissionForm key='new' onDone={close} onBusyChange={setBusy} />
        ) : detailQuery.isError ? (
          <DialogBody className='flex min-h-60 flex-col items-center justify-center gap-3 text-center'>
            <Icons.warning className='text-destructive size-6' aria-hidden='true' />
            <p className='text-sm font-medium'>Không tìm thấy nhiệm vụ #{missionId}</p>
            <Button variant='outline' size='sm' onClick={() => detailQuery.refetch()}>
              Thử lại
            </Button>
          </DialogBody>
        ) : !detailQuery.data ? (
          <DialogBody className='space-y-5'>
            <Skeleton className='h-10 w-full' />
            <Skeleton className='h-28 w-full' />
            <Skeleton className='h-10 w-2/3' />
            <Skeleton className='h-24 w-full' />
          </DialogBody>
        ) : (
          <MissionForm
            key={detailQuery.data.id}
            mission={detailQuery.data}
            onDone={close}
            onBusyChange={setBusy}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface MissionFormProps {
  // Có `mission` là sửa, không có là tạo mới
  mission?: MissionDetail;
  onDone: () => void;
  onBusyChange: (busy: boolean) => void;
}

function MissionForm({ mission, onDone, onBusyChange }: MissionFormProps) {
  const usersQuery = useQuery(missionUserOptionsQueryOptions());
  const assignments = mission?.assignments ?? [];
  // Người đã bị huỷ việc coi như không còn trong nhiệm vụ, chọn lại sẽ là thêm mới
  const initialAssigneeIds = assignments
    .filter((item) => item.status !== MISSION_STATUS.CANCELLED)
    .map((item) => item.assignee.id);
  // Nhiệm vụ một người một việc (đúng một người nhận): hiện thẻ chỉ đọc, không đổi được người nhận.
  // BE chưa có giá trị `kind` riêng cho loại này nên tạm nhận biết theo số người nhận
  const singleAssignee = assignments.length === 1 ? assignments[0].assignee : null;
  // Người đã hoàn thành thì không cho bỏ khỏi nhiệm vụ
  const completedAssigneeIds = assignments
    .filter((item) => item.status === MISSION_STATUS.DONE)
    .map((item) => item.assignee.id);

  const createMutation = useMutation({
    ...createMissionMutation,
    onSuccess: () => {
      toast.success('Đã tạo nhiệm vụ');
      onDone();
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể tạo nhiệm vụ'))
  });

  const updateMutation = useMutation({
    ...updateMissionMutation,
    onSuccess: () => {
      toast.success('Đã lưu thay đổi nhiệm vụ');
      onDone();
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể sửa nhiệm vụ'))
  });

  const form = useAppForm({
    defaultValues: getFormValues(mission),
    validators: {
      // Hạn không được ở quá khứ; khi sửa, giữ nguyên hạn cũ thì vẫn hợp lệ
      onSubmit: getMissionEditFormSchema(mission?.dueAt ? parseISO(mission.dueAt) : undefined)
    },
    onSubmit: async ({ value }) => {
      const title = value.title.trim();
      const content = value.content.trim();
      const dueAt = toDueAt(value.deadlineDate, value.deadlineTime);

      if (!mission) {
        await createMutation.mutateAsync({
          title,
          content,
          dueAt,
          assigneeUserIds: value.assigneeUserIds
        });
        return;
      }

      const addUserIds = value.assigneeUserIds.filter((id) => !initialAssigneeIds.includes(id));
      const removeUserIds = initialAssigneeIds.filter((id) => !value.assigneeUserIds.includes(id));

      const unchanged =
        title === mission.title &&
        content === mission.content &&
        // So sánh theo thời điểm vì BE trả UTC còn dueAt gửi đi kèm múi giờ local
        (mission.dueAt ? new Date(dueAt).getTime() === parseISO(mission.dueAt).getTime() : false) &&
        addUserIds.length === 0 &&
        removeUserIds.length === 0;
      if (unchanged) {
        toast.info('Chưa có thay đổi nào để lưu');
        return;
      }

      await updateMutation.mutateAsync({
        id: mission.id,
        data: { title, content, dueAt, addUserIds, removeUserIds }
      });
    }
  });

  const { FormTextField, FormTextareaField } = useFormFields<MissionEditFormValues>();
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting);

  useEffect(() => {
    onBusyChange(isSubmitting);
  }, [isSubmitting, onBusyChange]);
  // Form gỡ khỏi màn hình (dialog đóng) thì mở khoá lại
  useEffect(() => () => onBusyChange(false), [onBusyChange]);

  return (
    <>
      {/* Màn rộng: hai cột cao cố định, chỉ danh sách người nhận cuộn; màn hẹp: xếp dọc, thân dialog cuộn */}
      <DialogBody className='lg:flex lg:h-[min(600px,70svh)] lg:flex-col lg:overflow-hidden'>
        <form.AppForm>
          <form.Form
            id={FORM_ID}
            className='grid gap-5 p-0 lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)] lg:gap-6'
          >
            <div className='min-w-0 space-y-5'>
              <FormTextField
                name='title'
                label='Tiêu đề'
                required
                placeholder='Nhập tiêu đề nhiệm vụ'
                maxLength={255}
              />

              <FormTextareaField
                name='content'
                label='Nội dung'
                required
                placeholder='Nhập nội dung nhiệm vụ'
                className='min-h-36 resize-y'
              />

              {/* Hạn: một ô chọn cả ngày và giờ; hai giá trị vẫn kiểm lỗi riêng */}
              <form.AppField name='deadlineDate'>
                {(dateField) => (
                  <FormFieldSet>
                    <FormField>
                      <FieldLabel htmlFor={dateField.name}>
                        Hạn
                        <RequiredMark />
                      </FieldLabel>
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

              {/* Tên những người đã chọn, nằm dưới hạn */}
              <form.Subscribe selector={(state) => state.values.assigneeUserIds}>
                {(ids) => <MissionSelectedAssignees value={ids} users={usersQuery.data ?? []} />}
              </form.Subscribe>
            </div>

            <form.AppField name='assigneeUserIds'>
              {(field) => (
                <FormFieldSet className='min-h-0 gap-2 lg:flex'>
                  <FormField className='min-h-0 flex-1'>
                    <FieldLabel>
                      Giao cho
                      <RequiredMark />
                    </FieldLabel>
                    {singleAssignee ? (
                      <MissionAssigneeCard user={singleAssignee} />
                    ) : (
                      <MissionAssigneePicker
                        value={field.state.value}
                        onChange={field.handleChange}
                        users={usersQuery.data ?? []}
                        initialIds={initialAssigneeIds}
                        completedIds={completedAssigneeIds}
                        isPending={usersQuery.isPending}
                        invalid={!field.state.meta.isValid}
                        className='h-80 lg:h-auto lg:flex-1'
                      />
                    )}
                  </FormField>
                  <FormFieldError />
                </FormFieldSet>
              )}
            </form.AppField>
          </form.Form>
        </form.AppForm>
      </DialogBody>

      <DialogFixedFooter>
        <Button type='button' variant='outline' disabled={isSubmitting} onClick={onDone}>
          Huỷ
        </Button>
        <Button type='submit' form={FORM_ID} isLoading={isSubmitting}>
          <Icons.check /> {mission ? 'Lưu thay đổi' : 'Tạo nhiệm vụ'}
        </Button>
      </DialogFixedFooter>
    </>
  );
}

function getFormValues(mission?: MissionDetail): MissionEditFormValues {
  if (!mission) {
    // Tạo mới: hạn mặc định là thời điểm hiện tại + 2 tiếng
    const defaultDue = addHours(new Date(), 2);
    return {
      title: '',
      content: '',
      assigneeUserIds: [],
      deadlineDate: startOfDay(defaultDue),
      deadlineTime: format(defaultDue, 'HH:mm')
    };
  }
  return {
    title: mission.title,
    content: mission.content,
    assigneeUserIds: mission.assignments
      .filter((item) => item.status !== MISSION_STATUS.CANCELLED)
      .map((item) => item.assignee.id),
    deadlineDate: mission.dueAt ? parseISO(mission.dueAt) : undefined,
    deadlineTime: mission.dueAt ? formatTime(mission.dueAt) : ''
  };
}
