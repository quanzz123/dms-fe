import { useCallback, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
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
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api-error';
import { formatShortDateTime } from '@/shared/utils';
import {
  deleteAnnouncementMutation,
  sendAnnouncementMutation,
  unscheduleAnnouncementMutation
} from '../api/mutations';
import { announcementSummaryQueryOptions } from '../api/queries';
import type { Announcement } from '../api/types';
import { ANNOUNCEMENT_AUDIENCE, ANNOUNCEMENT_STATUS } from '../constants';
import { formatCount } from '../utils';

export const ANNOUNCEMENT_ACTION = {
  EDIT: 'edit',
  SEND: 'send',
  UNSCHEDULE: 'unschedule',
  DELETE: 'delete'
} as const;
export type AnnouncementAction = (typeof ANNOUNCEMENT_ACTION)[keyof typeof ANNOUNCEMENT_ACTION];

type ConfirmAction = Exclude<AnnouncementAction, 'edit'>;

// Thao tác hợp lệ theo trạng thái: đã gửi thì không làm gì được nữa
export function actionsFor(item: Pick<Announcement, 'status'>): AnnouncementAction[] {
  if (item.status === ANNOUNCEMENT_STATUS.SENT) return [];
  return item.status === ANNOUNCEMENT_STATUS.SCHEDULED
    ? [
      ANNOUNCEMENT_ACTION.EDIT,
      ANNOUNCEMENT_ACTION.SEND,
      ANNOUNCEMENT_ACTION.UNSCHEDULE,
      ANNOUNCEMENT_ACTION.DELETE
    ]
    : [ANNOUNCEMENT_ACTION.EDIT, ANNOUNCEMENT_ACTION.SEND, ANNOUNCEMENT_ACTION.DELETE];
}

export const ACTION_LABEL: Record<AnnouncementAction, string> = {
  [ANNOUNCEMENT_ACTION.EDIT]: 'Cập nhật',
  [ANNOUNCEMENT_ACTION.SEND]: 'Gửi ngay',
  [ANNOUNCEMENT_ACTION.UNSCHEDULE]: 'Huỷ hẹn giờ',
  [ANNOUNCEMENT_ACTION.DELETE]: 'Xoá'
};

// Mã lỗi khi thông báo đã được gửi (bởi admin khác hoặc job hẹn giờ)
export const ALREADY_SENT_CODE = 'NOTIFICATION_003';

interface PendingAction {
  action: ConfirmAction;
  item: Announcement;
  // Số người đã chọn (khi audience = users), để ghi trong câu xác nhận gửi
  userCount?: number;
}

// Một chỗ cho các thao tác trên thông báo nội bộ: gọi `request` từ menu của dòng hoặc nút trong panel,
// hộp xác nhận nằm ở `dialog` (đặt một lần dưới bảng)
export function useAnnouncementActions(onEdit: (id: number) => void) {
  const [pending, setPending] = useState<PendingAction | null>(null);
  const summaryQuery = useQuery({ ...announcementSummaryQueryOptions(), enabled: !!pending });

  const onError = (fallback: string) => (error: unknown) => {
    toast.error(
      getApiErrorCode(error) === ALREADY_SENT_CODE
        ? 'Thông báo đã được gửi, không thay đổi được nữa'
        : getApiErrorMessage(error, fallback)
    );
  };
  const close = () => setPending(null);

  const sendMutation = useMutation({
    ...sendAnnouncementMutation,
    onSuccess: (detail) =>
      toast.success(`Đã gửi tới ${formatCount(detail.recipientCount ?? 0)} người`),
    onError: onError('Không thể gửi thông báo')
  });
  const unscheduleMutation = useMutation({
    ...unscheduleAnnouncementMutation,
    onSuccess: () => toast.success('Đã huỷ hẹn giờ, thông báo về nháp'),
    onError: onError('Không thể huỷ hẹn giờ')
  });
  const deleteMutation = useMutation({
    ...deleteAnnouncementMutation,
    onSuccess: () => toast.success('Đã xoá thông báo'),
    onError: onError('Không thể xoá thông báo')
  });
  const isWorking =
    sendMutation.isPending || unscheduleMutation.isPending || deleteMutation.isPending;

  // Ổn định giữa các lần render để cột của bảng không bị dựng lại
  const request = useCallback(
    (action: AnnouncementAction, item: Announcement, userCount?: number) => {
      if (action === ANNOUNCEMENT_ACTION.EDIT) {
        onEdit(item.id);
        return;
      }
      setPending({ action, item, userCount });
    },
    [onEdit]
  );

  const confirm = () => {
    if (!pending) return;
    const { action, item } = pending;
    const options = { onSettled: close };
    if (action === ANNOUNCEMENT_ACTION.SEND) sendMutation.mutate(item.id, options);
    else if (action === ANNOUNCEMENT_ACTION.UNSCHEDULE)
      unscheduleMutation.mutate(item.id, options);
    else deleteMutation.mutate(item.id, options);
  };

  const audienceSize = (() => {
    if (!pending) return undefined;
    const { item } = pending;
    if (item.audience === ANNOUNCEMENT_AUDIENCE.USERS) return pending.userCount;
    return summaryQuery.data?.audienceSizes[item.audience];
  })();

  const copy = pending ? confirmCopy(pending.action, pending.item, audienceSize) : null;

  const dialog = (
    <AlertDialog open={!!pending} onOpenChange={(open) => !open && !isWorking && close()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy?.title}</AlertDialogTitle>
          <AlertDialogDescription>{copy?.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isWorking}>Không</AlertDialogCancel>
          <Button
            variant={pending?.action === ANNOUNCEMENT_ACTION.DELETE ? 'destructive' : 'default'}
            disabled={isWorking}
            onClick={confirm}
          >
            {isWorking && <Spinner className='size-4' />}
            {copy?.confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { request, dialog };
}

function confirmCopy(action: ConfirmAction, item: Announcement, audienceSize: number | undefined) {
  const who =
    audienceSize === undefined ? 'người nhận' : `khoảng ${formatCount(audienceSize)} người`;
  switch (action) {
    case ANNOUNCEMENT_ACTION.SEND:
      return {
        title: 'Gửi thông báo ngay?',
        description: `“${item.title}” sẽ được gửi tới ${who}, kèm báo về điện thoại. Đã gửi thì không sửa hay thu hồi được.`,
        confirm: 'Gửi ngay'
      };
    case ANNOUNCEMENT_ACTION.UNSCHEDULE:
      return {
        title: 'Huỷ hẹn giờ?',
        description: `Thông báo sẽ không được gửi lúc ${formatShortDateTime(item.scheduledAt, ' · ')} và trở về nháp.`,
        confirm: 'Huỷ hẹn giờ'
      };
    default:
      return {
        title: 'Xoá thông báo?',
        description: `“${item.title}” và tệp đính kèm sẽ bị xoá. Không khôi phục được.`,
        confirm: 'Xoá'
      };
  }
}
