import { useMutation } from '@tanstack/react-query';
import { addDays, format } from 'date-fns';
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
import { endEarlyDelegationMutation } from '../api/mutations';
import type { Delegation } from '../api/types';

interface EndEarlyDelegationAlertProps {
  delegation: Delegation | null;
  onOpenChange: (open: boolean) => void;
}

export function EndEarlyDelegationAlert({
  delegation,
  onOpenChange
}: EndEarlyDelegationAlertProps) {
  const endEarlyMutation = useMutation({
    ...endEarlyDelegationMutation,
    onSuccess: () => {
      toast.success('Đã kết thúc sớm lượt giao thay');
      onOpenChange(false);
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể kết thúc sớm giao thay'))
  });

  const substituteName = delegation?.substituteUser.fullName ?? '';
  const absentName = delegation?.absentUser.fullName ?? '';
  const subtitle = delegation
    ? `${substituteName} thay ${absentName} - ${formatDate(delegation.fromDate)} - ${formatDate(delegation.toDate)}`
    : '';
  const tomorrowLabel = format(addDays(new Date(), 1), 'd/M');

  const handleConfirm = () => {
    if (delegation) endEarlyMutation.mutate(delegation.id);
  };

  return (
    <Dialog
      open={!!delegation}
      onOpenChange={(open) => !endEarlyMutation.isPending && onOpenChange(open)}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Kết thúc sớm giao thay?</DialogTitle>
          {subtitle && <p className='text-muted-foreground text-sm font-medium'>{subtitle}</p>}
          <DialogDescription asChild>
            <div className='space-y-2 pt-1'>
              <div className='space-y-1 rounded-md bg-amber-50 px-3 py-2 text-amber-800'>
                <p>
                  Từ ngày mai {tomorrowLabel}: {substituteName} không còn thấy khách và tuyến của{' '}
                  {absentName}; {absentName} đi lại tuyến bình thường.
                </p>
                <p>
                  Tuyến của {substituteName} đi hôm nay (kể cả đã gộp) vẫn đi tiếp đến khi kết thúc.
                </p>
              </div>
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
            disabled={endEarlyMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </Button>
          <Button
            type='button'
            variant='destructive'
            isLoading={endEarlyMutation.isPending}
            onClick={handleConfirm}
          >
            Kết thúc sớm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
