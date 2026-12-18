import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api-error';
import { cancelMissionMutation } from '../api/mutations';
import type { MissionDetail } from '../api/types';
import { MissionFormDialog } from './mission-form-dialog';

interface MissionDetailActionsProps {
  mission: MissionDetail;
}

// Nút Huỷ và Cập nhật ở cuối tab Thông tin của chi tiết nhiệm vụ; trạng thái khoá theo `canEdit` / `canCancel` do BE trả
export function MissionDetailActions({ mission }: MissionDetailActionsProps) {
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

  return (
    <>
      <Button
        variant='destructive'
        disabled={!mission.canCancel}
        onClick={() => setCancelOpen(true)}
      >
        Huỷ nhiệm vụ
      </Button>
      <Button disabled={!mission.canEdit} onClick={() => setEditOpen(true)}>
        <Icons.edit className='size-4' /> Cập nhật
      </Button>

      <MissionFormDialog open={editOpen} onOpenChange={setEditOpen} missionId={mission.id} />
      <AlertModal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancelMutation.mutate(mission.id)}
        loading={cancelMutation.isPending}
        title='Huỷ nhiệm vụ này?'
        description='Nhiệm vụ sẽ được huỷ cho tất cả người nhận. Bạn chắc chắn chứ?'
        confirmLabel='Huỷ nhiệm vụ'
      />
    </>
  );
}
