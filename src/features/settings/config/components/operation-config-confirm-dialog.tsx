import { addDays } from 'date-fns';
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
import { formatDate } from '@/shared/utils';
import { OPERATION_CONFIG_GROUPS } from '../constants';
import type { OperationConfigFormValues } from '../schemas/operation-config';

interface OperationConfigConfirmDialogProps {
  open: boolean;
  current: OperationConfigFormValues;
  next: OperationConfigFormValues | null;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const formatValue = (value: string | number, unit?: string) =>
  unit ? `${value} ${unit}` : String(value);

// Xác nhận lưu: liệt kê các cấu hình có thay đổi dạng "giá trị cũ → giá trị mới"
export function OperationConfigConfirmDialog({
  open,
  current,
  next,
  isPending,
  onOpenChange,
  onConfirm
}: OperationConfigConfirmDialogProps) {
  const changes = next
    ? OPERATION_CONFIG_GROUPS.flatMap((group) => group.fields).filter(
        (field) => current[field.key] !== next[field.key]
      )
    : [];

  return (
    <AlertDialog open={open} onOpenChange={(value) => !isPending && onOpenChange(value)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Lưu cấu hình mới?</AlertDialogTitle>
          <AlertDialogDescription className='sr-only'>
            Xác nhận các thay đổi cấu hình vận hành
          </AlertDialogDescription>
        </AlertDialogHeader>
        {next && (
          <>
            <div className='divide-y rounded-lg border px-4'>
              {changes.map((field) => (
                <div key={field.key} className='flex items-center justify-between gap-4 py-3'>
                  <span className='text-sm'>{field.title}</span>
                  <span className='shrink-0 text-sm font-semibold'>
                    {formatValue(current[field.key], field.unit)} →{' '}
                    {formatValue(next[field.key], field.unit)}
                  </span>
                </div>
              ))}
            </div>
            <p className='text-sm'>
              Áp dụng từ{' '}
              <strong className='font-semibold'>
                00:00 ngày {formatDate(addDays(new Date(), 1))}
              </strong>
              . Tuyến và lượt ghé hôm nay vẫn dùng cấu hình cũ.
            </p>
          </>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Huỷ</AlertDialogCancel>
          <Button isLoading={isPending} onClick={onConfirm}>
            Lưu
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
