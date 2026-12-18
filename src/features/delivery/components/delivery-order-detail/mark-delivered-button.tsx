import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { DELIVERY_STATUS, POS_ORDER_STATUS } from '@/constants';
import { getApiErrorMessage } from '@/lib/api-error';
import { confirmDeliveryMutation } from '../../api/mutations';
import type { DeliveryDetail } from '../../api/types';

// Admin xác nhận đơn đã giao (khách đến lấy, hoặc sau khi tài xế giao thất bại).
// Chỉ hiện khi đơn còn chưa giao xong; đặt ở hàng nút cuối tab Thông tin.
export function MarkDeliveredButton({
  delivery,
  className
}: {
  delivery: DeliveryDetail;
  className?: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const confirmMutation = useMutation({
    ...confirmDeliveryMutation,
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể xác nhận giao hàng'))
  });
  // Đơn đã huỷ bên POS thì không còn gì để giao
  const canMarkDelivered =
    delivery.orderStatus !== POS_ORDER_STATUS.CANCELLED &&
    (delivery.status === DELIVERY_STATUS.NOT_DELIVERED ||
      delivery.status === DELIVERY_STATUS.DELIVERING ||
      delivery.status === DELIVERY_STATUS.FAILED);

  if (!canMarkDelivered) return null;

  return (
    <>
      <Button className={className} onClick={() => setConfirmOpen(true)}>
        <Icons.check aria-hidden='true' />
        Giao thành công
      </Button>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận giao thành công đơn {delivery.code}?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Huỷ</AlertDialogCancel>
            <Button
              disabled={confirmMutation.isPending}
              onClick={() =>
                confirmMutation.mutate(delivery.posInvoiceId, {
                  onSuccess: () => {
                    toast.success('Đã xác nhận giao thành công');
                    setConfirmOpen(false);
                  }
                })
              }
            >
              Xác nhận
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
