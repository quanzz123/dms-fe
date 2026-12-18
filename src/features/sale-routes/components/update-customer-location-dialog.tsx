import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Icons } from '@/components/icons';
import { operationConfigQueryOptions } from '@/features/settings/config/api/queries';
import type { ApiStopCustomer, SaleRouteStopVisit } from '../api/types';
import { formatDateTime } from '@/shared/utils';

interface UpdateCustomerLocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: ApiStopCustomer;
  visit?: SaleRouteStopVisit | null;
  onConfirm?: () => void;
  isPending?: boolean;
}

const formatCoordinates = (latitude: number, longitude: number) => `${latitude}, ${longitude}`;

// Modal cập nhật toạ độ khách hàng theo vị trí check-in của lượt ghé
export function UpdateCustomerLocationDialog({
  open,
  onOpenChange,
  customer,
  visit,
  onConfirm,
  isPending = false
}: UpdateCustomerLocationDialogProps) {
  const currentLocation = customer?.location;
  const checkIn = visit?.checkIn;
  const accuracyM = checkIn?.accuracyM ?? null;
  // Ngưỡng sai số GPS lấy từ cấu hình vận hành của backend; chưa tải xong thì không cảnh báo
  const { data: operationConfig } = useQuery(operationConfigQueryOptions());
  const maxAccuracyM = operationConfig?.maxAccuracyM;
  const lowAccuracy = accuracyM != null && maxAccuracyM != null && accuracyM > maxAccuracyM;

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !isPending && onOpenChange(nextOpen)}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle className='text-lg font-bold'>Cập nhật toạ độ khách?</DialogTitle>
          <DialogDescription>
            {[customer?.fullName, customer?.code].filter(Boolean).join(' · ')}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {/* So sánh toạ độ hiện tại và toạ độ mới */}
          <div className='overflow-hidden rounded-lg border'>
            <div className='flex items-start justify-between gap-4 px-4 py-3'>
              <span className='text-sm text-muted-foreground'>Toạ độ hiện tại</span>
              <span className='text-right text-sm text-foreground'>
                {currentLocation
                  ? formatCoordinates(currentLocation.latitude, currentLocation.longitude)
                  : '—'}
              </span>
            </div>
            <div className='flex items-start justify-between gap-4 bg-primary/5 px-4 py-3'>
              <span className='text-sm text-muted-foreground'>Toạ độ mới</span>
              <div className='text-right'>
                <div className='text-sm font-bold text-foreground'>
                  {checkIn ? formatCoordinates(checkIn.latitude, checkIn.longitude) : '—'}
                </div>
                {visit && (
                  <div className='text-xs text-muted-foreground'>
                    {[
                      `Check-in ${formatDateTime(visit.checkInAt)}`,
                      accuracyM != null ? `GPS ±${Math.round(accuracyM)}m` : undefined
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
              </div>
            </div>
          </div>

          {visit && (
            <p className='text-sm text-foreground'>
              Hai điểm cách nhau <strong>{Math.round(visit.distanceM)}m</strong>. Toạ độ mới áp dụng
              từ lần check-in sau; các lượt ghé cũ giữ khoảng lệch cũ. Thay đổi được ghi nhật ký.
            </p>
          )}

          {/* Chỉ hiện khi sai số GPS vượt ngưỡng */}
          {lowAccuracy && (
            <div className='flex items-start gap-2 rounded-[10px] bg-amber-50 px-3 py-2.5 text-sm text-amber-800'>
              <Icons.warning className='mt-0.5 size-4 shrink-0' />
              <span>Vị trí lượt này kém chính xác, vẫn cập nhật?</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </Button>
          <Button
            type='button'
            onClick={onConfirm}
            disabled={!checkIn || isPending}
            className='bg-primary hover:bg-primary'
          >
            {isPending ? 'Đang cập nhật...' : 'Cập nhật toạ độ'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
