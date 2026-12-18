import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Link } from '@tanstack/react-router';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api-error';
import { Button } from '@/components/ui/button';
import {
  DIALOG_FIXED_LAYOUT,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFixedFooter,
  DialogFixedHeader,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { StatCard } from '@/components/stat-card';
import { DELEGATION_STATUS } from '@/constants';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { activeSalesQueryOptions } from '@/features/employees/substitute-delivery/api/queries';
import { transferCustomersMutation } from '../api/mutations';
import { delegationScopeQueryOptions } from '../api/queries';
import type { DelegationScope } from '../api/types';
import { TransferRouteList } from './transfer-route-list';
import { SaleSelect } from '@/features/employees/substitute-delivery/components/sale-select';

// Mã lỗi khi nhân viên hiện tại đang có lịch giao thay còn hiệu lực
const ACTIVE_DELEGATION_ERROR_CODE = 'CUSTOMER_TRANSFER_004';
const ACTIVE_DELEGATION_ERROR_MESSAGE =
  'Nhân viên hiện có lịch giao thay đang diễn ra hoặc sắp tới. Vui lòng hủy hoặc chờ lịch giao thay kết thúc trước khi chuyển tuyến.';
// Cảnh báo trong hộp xác nhận chuyển tuyến
const TRANSFER_CONFIRM_WARNING =
  'Có hiệu lực ngay và không tự hoàn tác. Muốn trả lại phải chuyển ngược lại và việc này cũng ghi vào nhật ký.';

interface TransferRouteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Đang tick đúng một nhân viên thì điền sẵn vào ô "Nhân viên hiện tại"
  defaultFromUserId?: number;
  // Gọi sau khi chuyển tuyến thành công
  onSuccess?: () => void;
}

// Chuyển toàn bộ tuyến của một nhân viên kinh doanh sang nhân viên kinh doanh khác
export function TransferRouteDialog({
  open,
  onOpenChange,
  defaultFromUserId,
  onSuccess
}: TransferRouteDialogProps) {
  const [fromUserId, setFromUserId] = useState<number>();
  const [toUserId, setToUserId] = useState<number>();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const salesQuery = useQuery({ ...activeSalesQueryOptions(), enabled: open });
  const sales = salesQuery.data;

  // Chọn nhân viên (ở cả hai ô) thì lấy số tuyến, số khách để hiện ngay trên ô
  const fromScopeQuery = useQuery({ ...delegationScopeQueryOptions(fromUserId), enabled: open });
  const toScopeQuery = useQuery({ ...delegationScopeQueryOptions(toUserId), enabled: open });
  const fromScope = fromScopeQuery.data;
  const toScope = toScopeQuery.data;
  const formatScope = (scope?: DelegationScope) =>
    scope ? `${scope.routeCount} tuyến • ${scope.customerCount} khách` : undefined;

  // Mỗi ô không hiện người đã chọn ở ô kia
  const fromOptions = useMemo(
    () => (sales ?? []).filter((sale) => sale.id !== toUserId),
    [sales, toUserId]
  );
  const toOptions = useMemo(
    () => (sales ?? []).filter((sale) => sale.id !== fromUserId),
    [sales, fromUserId]
  );

  // Mở thì điền sẵn người đang được tick (nếu có), đóng thì xoá lựa chọn
  useEffect(() => {
    setFromUserId(open ? defaultFromUserId : undefined);
    setToUserId(undefined);
    setIsConfirmOpen(false);
  }, [open, defaultFromUserId]);

  const fromName = sales?.find((sale) => sale.id === fromUserId)?.fullName;
  const toName = sales?.find((sale) => sale.id === toUserId)?.fullName;

  const transferMutation = useMutation({
    ...transferCustomersMutation,
    onSuccess: (result) => {
      toast.success(`Đã chuyển ${result.routeCount} tuyến, ${result.customerCount} khách`);
      setIsConfirmOpen(false);
      onOpenChange(false);
      onSuccess?.();
    },
    // Lỗi hiện trong popup chính, nên đóng hộp xác nhận để người dùng thấy
    onError: () => setIsConfirmOpen(false)
  });

  // Đổi người chọn hoặc mở/đóng popup thì bỏ lỗi cũ
  const resetTransfer = transferMutation.reset;
  useEffect(() => {
    resetTransfer();
  }, [open, fromUserId, toUserId, resetTransfer]);

  // Có lỗi thì khoá nút cho đến khi đổi người chọn (lúc đó lỗi được xoá)
  const canSubmit =
    fromUserId !== undefined && toUserId !== undefined && !transferMutation.isError;

  // Bấm "Chuyển tuyến" thì hỏi xác nhận, bấm "Chuyển" trong hộp xác nhận mới gọi API
  const handleConfirm = () => {
    if (fromUserId === undefined || toUserId === undefined) return;
    transferMutation.mutate({ fromUserId, toUserId });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent disableOutsideClose className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-2xl')}>
        <DialogFixedHeader>
          <DialogTitle>Chuyển tuyến</DialogTitle>
          <DialogDescription>
            Chuyển toàn bộ tuyến từ một nhân viên kinh doanh sang nhân viên kinh doanh khác
          </DialogDescription>
        </DialogFixedHeader>

        <DialogBody>
          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label>
                Nhân viên hiện tại <span className='text-destructive'>*</span>
              </Label>
              <SaleSelect
                value={fromUserId}
                onChange={setFromUserId}
                options={fromOptions}
                selectedSuffix={formatScope(fromScopeQuery.data)}
                placeholder='Tìm và chọn nhân viên có tuyến cần chuyển'
                disabled={salesQuery.isPending}
              />
            </div>

            <div className='space-y-2'>
              <Label>
                Nhân viên nhận tuyến <span className='text-destructive'>*</span>
              </Label>
              <SaleSelect
                value={toUserId}
                onChange={setToUserId}
                options={toOptions}
                selectedSuffix={formatScope(toScopeQuery.data)}
                placeholder='Tìm và chọn nhân viên nhận tuyến'
                disabled={salesQuery.isPending}
              />
            </div>

            {salesQuery.isError && (
              <p className='text-destructive text-sm'>Không thể tải danh sách nhân viên</p>
            )}

            {/* Chỉ hiện khi đã có số liệu của cả hai nhân viên */}
            {fromScope && toScope && !transferMutation.isError && (
              <div className='grid gap-3 sm:grid-cols-3'>
                <StatCard label='Tuyến sẽ chuyển' value={fromScope.routeCount} />
                <StatCard label='Khách sẽ chuyển' value={fromScope.customerCount} />
                <StatCard
                  label='Sẽ có sau khi chuyển'
                  value={`${fromScope.customerCount + toScope.customerCount} khách`}
                />
              </div>
            )}

            {fromUserId !== undefined && !transferMutation.isError && (
              <TransferRouteList saleUserId={fromUserId} />
            )}

            {transferMutation.isError &&
              (getApiErrorCode(transferMutation.error) === ACTIVE_DELEGATION_ERROR_CODE ? (
                <div
                  role='alert'
                  className='flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-900'
                >
                  <Icons.alertCircle className='mt-0.5 size-4 shrink-0' aria-hidden='true' />
                  <div className='space-y-2 text-sm'>
                    <p className='font-semibold'>Không thể chuyển tuyến</p>
                    <p>{ACTIVE_DELEGATION_ERROR_MESSAGE}</p>
                    {fromUserId !== undefined && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to='/employees/substitute'
                            search={{
                              absentUserId: fromUserId,
                              delegationStatus: DELEGATION_STATUS.ACTIVE
                            }}
                            className='inline-block font-medium underline'
                          >
                            Xem lịch giao thay
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent>
                          Mở màn Giao thay, chỉ hiện lịch của {fromName ?? 'nhân viên này'}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </div>
              ) : (
                <p
                  role='alert'
                  className='rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900'
                >
                  {getApiErrorMessage(transferMutation.error, 'Không thể chuyển tuyến')}
                </p>
              ))}
          </div>
        </DialogBody>

        <DialogFixedFooter>
          <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
            Huỷ
          </Button>
          <Button type='button' disabled={!canSubmit} onClick={() => setIsConfirmOpen(true)}>
            <Icons.routes className='size-4' aria-hidden='true' />
            Chuyển tuyến
          </Button>
        </DialogFixedFooter>

        {/* Đặt trong DialogContent của popup cha */}
        <Dialog
          open={isConfirmOpen}
          onOpenChange={(next) => !transferMutation.isPending && setIsConfirmOpen(next)}
        >
          <DialogContent disableOutsideClose className='sm:max-w-lg'>
            <DialogHeader>
              <DialogTitle>Xác nhận chuyển tuyến</DialogTitle>
            </DialogHeader>
            <div className='space-y-4 text-sm'>
              <p>
                Chuyển{' '}
                {fromScope && (
                  <span className='font-semibold'>
                    {fromScope.routeCount} tuyến, {fromScope.customerCount} khách
                  </span>
                )}{' '}
                từ <span className='font-semibold'>{fromName}</span> sang{' '}
                <span className='font-semibold'>{toName}</span>?
              </p>
              <p className='rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900'>
                {TRANSFER_CONFIRM_WARNING}
              </p>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                disabled={transferMutation.isPending}
                onClick={() => setIsConfirmOpen(false)}
              >
                Quay lại
              </Button>
              <Button
                type='button'
                variant='destructive'
                isLoading={transferMutation.isPending}
                onClick={handleConfirm}
              >
                Chuyển
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
