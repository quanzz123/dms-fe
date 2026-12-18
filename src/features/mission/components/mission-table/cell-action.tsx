import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { MISSION_TASK_STATUS } from '@/constants';
import { getApiErrorMessage } from '@/lib/api-error';
import { cancelMissionMutation } from '../../api/mutations';
import type { Mission } from '../../api/types';
import { MissionFormDialog } from '../mission-form-dialog';

interface CellActionProps {
  data: Mission;
}

// Menu thao tác của một dòng: sửa, huỷ nhiệm vụ (chi tiết mở bằng cách bấm dòng)
export function CellAction({ data }: CellActionProps) {
  const { id, status } = data;
  const [editOpen, setEditOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const cancelMutation = useMutation({
    ...cancelMissionMutation,
    onSuccess: () => {
      toast.success('Đã huỷ nhiệm vụ');
      setCancelOpen(false);
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể huỷ nhiệm vụ'))
  });

  const isFinished =
    status === MISSION_TASK_STATUS.CANCELLED || status === MISSION_TASK_STATUS.COMPLETED;

  // Đã có người hoàn thành thì không cho huỷ nhiệm vụ
  const hasCompleted = (data.progress?.done ?? 0) > 0;

  return (
    <div className='flex w-full items-center justify-center'>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' size='icon' aria-label='Thao tác'>
            <Icons.moreHorizontal className='size-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuItem disabled={isFinished} onSelect={() => setEditOpen(true)}>
            <Icons.edit className='text-muted-foreground mr-2 size-4' />
            Cập nhật
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={isFinished || hasCompleted}
            onSelect={() => setCancelOpen(true)}
          >
            <Icons.trash className='text-muted-foreground mr-2 size-4' />
            <div className='flex flex-col'>
              <span>Huỷ nhiệm vụ</span>
              {hasCompleted && (
                <span className='text-muted-foreground text-xs'>Đã có người hoàn thành</span>
              )}
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <MissionFormDialog open={editOpen} onOpenChange={setEditOpen} missionId={id} />
      <AlertModal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancelMutation.mutate(id)}
        loading={cancelMutation.isPending}
        title='Huỷ nhiệm vụ này?'
        description='Nhiệm vụ sẽ được huỷ cho tất cả người nhận. Bạn chắc chắn chứ?'
        confirmLabel='Huỷ nhiệm vụ'
      />
    </div>
  );
}
