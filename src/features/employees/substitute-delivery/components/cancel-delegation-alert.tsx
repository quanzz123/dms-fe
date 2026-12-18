import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { getApiErrorMessage } from '@/lib/api-error';
import { formatDate } from '@/shared/utils';
import { cancelDelegationMutation } from '../api/mutations';
import type { Delegation } from '../api/types';

interface CancelDelegationAlertProps {
  delegation: Delegation | null;
  onOpenChange: (open: boolean) => void;
}

export function CancelDelegationAlert({ delegation, onOpenChange }: CancelDelegationAlertProps) {
  const cancelMutation = useMutation({
    ...cancelDelegationMutation,
    onSuccess: () => {
      toast.success('Đã huỷ lượt giao thay');
      onOpenChange(false);
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể huỷ lượt giao thay'))
  });

  const substituteName = delegation?.substituteUser.fullName ?? '';
  const absentName = delegation?.absentUser.fullName ?? '';
  const subtitle = delegation
    ? `${substituteName} thay ${absentName} - ${formatDate(delegation.fromDate)} - ${formatDate(delegation.toDate)}`
    : '';

  return (
    <Dialog
      open={!!delegation}
      onOpenChange={(open) => !cancelMutation.isPending && onOpenChange(open)}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Huỷ giao thay?</DialogTitle>
          {subtitle && <p className='text-muted-foreground text-sm font-medium'>{subtitle}</p>}
          <DialogDescription asChild>
            <div className='space-y-1 pt-1'>
              <p>
                Lần giao thay chưa bắt đầu sẽ bị huỷ, {substituteName} không còn thấy khách và tuyến
                của {absentName} trong khoảng này.
              </p>
              <p>
                {substituteName} và {absentName} nhận thông báo.
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className='pt-2'>
          <Button
            type='button'
            variant='outline'
            disabled={cancelMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </Button>
          <Button
            type='button'
            variant='destructive'
            isLoading={cancelMutation.isPending}
            onClick={() => delegation && cancelMutation.mutate(delegation.id)}
          >
            Huỷ giao thay
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
