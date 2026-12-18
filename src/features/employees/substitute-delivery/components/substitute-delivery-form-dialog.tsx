import { useEffect, useMemo, useState } from 'react';
import { max, parseISO, startOfToday } from 'date-fns';
import type { Matcher } from 'react-day-picker';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Icons } from '@/components/icons';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getApiErrorMessage } from '@/lib/api-error';
import { createDelegationMutation, updateDelegationMutation } from '../api/mutations';
import { activeSalesQueryOptions, delegationsQueryOptions } from '../api/queries';
import type { Delegation, DelegationUser } from '../api/types';
import { isOpenDelegation, isOverlapping } from '../utils';
import { DateField } from './date-field';
import { SaleSelect } from './sale-select';
import { toDateParam } from '@/shared/utils';

// Lấy đủ các lượt đang mở để kiểm tra trùng lịch ngay trên form
const OVERLAP_CHECK_PAGE_SIZE = 100;

interface SubstituteDeliveryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Khi truyền delegation vào thì form chuyển sang chế độ sửa (Sale nghỉ luôn bị khoá).
  // Nếu `editLimited` thì chỉ sửa được Đến ngày và Ghi chú; lần giao đã kết thúc sớm thì khoá cả Đến ngày
  delegation?: Delegation | null;
  // Điền sẵn và khoá Sale nghỉ (ví dụ khi mở từ hồ sơ nhân viên sale)
  defaultAbsentUser?: DelegationUser | null;
}

export function SubstituteDeliveryFormDialog({
  open,
  onOpenChange,
  delegation,
  defaultAbsentUser
}: SubstituteDeliveryFormDialogProps) {
  const isEditing = !!delegation;
  const isEditLimited = !!delegation?.editLimited;
  const isToDateLocked = isEditLimited && !!delegation?.endedEarly;
  const [absentUserId, setAbsentUserId] = useState<number>();
  const [substituteUserId, setSubstituteUserId] = useState<number>();
  const [fromDate, setFromDate] = useState<Date>();
  const [toDate, setToDate] = useState<Date>();
  const [note, setNote] = useState('');
  // Lỗi do server trả về (ví dụ sale nghỉ đã bắt đầu tuyến hôm nay)
  const [serverError, setServerError] = useState<string>();

  const salesQuery = useQuery({ ...activeSalesQueryOptions(), enabled: open });
  const delegationsQuery = useQuery({
    ...delegationsQueryOptions({ pageSize: OVERLAP_CHECK_PAGE_SIZE }),
    enabled: open
  });

  const createMutation = useMutation({
    ...createDelegationMutation,
    onSuccess: () => {
      toast.success('Tạo giao thay thành công');
      onOpenChange(false);
    },
    onError: (error) => setServerError(getApiErrorMessage(error, 'Không thể tạo giao thay'))
  });

  const updateMutation = useMutation({
    ...updateDelegationMutation,
    onSuccess: () => {
      toast.success('Cập nhật giao thay thành công');
      onOpenChange(false);
    },
    onError: (error) => setServerError(getApiErrorMessage(error, 'Không thể cập nhật giao thay'))
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const range = useMemo(
    () =>
      fromDate && toDate ? { fromDate: toDateParam(fromDate), toDate: toDateParam(toDate) } : null,
    [fromDate, toDate]
  );

  const openDelegations = useMemo(
    () => (delegationsQuery.data?.items ?? []).filter(isOpenDelegation),
    [delegationsQuery.data]
  );

  // Sale nghỉ đã có lịch giao thay trùng khoảng ngày đã chọn (bỏ qua chính bản ghi đang sửa)
  const hasOverlap =
    !!range &&
    absentUserId !== undefined &&
    openDelegations.some(
      (item) =>
        item.id !== delegation?.id &&
        item.absentUser.id === absentUserId &&
        isOverlapping(item, range)
    );

  // Sale thay: bỏ chính người nghỉ và những người đang nghỉ trong khoảng ngày đã chọn
  const substituteOptions = useMemo(() => {
    const onLeaveIds = new Set(
      range
        ? openDelegations
            .filter((item) => item.id !== delegation?.id && isOverlapping(item, range))
            .map((item) => item.absentUser.id)
        : []
    );
    const list = (salesQuery.data ?? []).filter(
      (sale) => sale.id !== absentUserId && !onLeaveIds.has(sale.id)
    );
    // Đảm bảo người thay hiện tại vẫn hiển thị trong danh sách khi sửa
    if (delegation && !list.some((sale) => sale.id === delegation.substituteUser.id)) {
      list.push(delegation.substituteUser);
    }
    return list;
  }, [salesQuery.data, openDelegations, range, absentUserId, delegation]);

  const absentOptions = useMemo(() => {
    const list = [...(salesQuery.data ?? [])];
    if (delegation && !list.some((sale) => sale.id === delegation.absentUser.id)) {
      list.push(delegation.absentUser);
    }
    if (defaultAbsentUser && !list.some((sale) => sale.id === defaultAbsentUser.id)) {
      list.push(defaultAbsentUser);
    }
    return list;
  }, [salesQuery.data, delegation, defaultAbsentUser]);

  // Người thay đã chọn nhưng không còn hợp lệ sau khi đổi người nghỉ hoặc khoảng ngày
  useEffect(() => {
    if (
      substituteUserId !== undefined &&
      salesQuery.data &&
      !substituteOptions.some((sale) => sale.id === substituteUserId)
    ) {
      setSubstituteUserId(undefined);
    }
  }, [substituteOptions, substituteUserId, salesQuery.data]);

  useEffect(() => {
    if (open && delegation) {
      setAbsentUserId(delegation.absentUser.id);
      setSubstituteUserId(delegation.substituteUser.id);
      setFromDate(parseISO(delegation.fromDate));
      setToDate(parseISO(delegation.toDate));
      setNote(delegation.note ?? '');
      setServerError(undefined);
      return;
    }
    if (open && defaultAbsentUser) {
      setAbsentUserId(defaultAbsentUser.id);
      setServerError(undefined);
      return;
    }
    if (!open) {
      setAbsentUserId(undefined);
      setSubstituteUserId(undefined);
      setFromDate(undefined);
      setToDate(undefined);
      setNote('');
      setServerError(undefined);
      createMutation.reset();
      updateMutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, delegation, defaultAbsentUser]);

  const absentUserName = absentOptions.find((sale) => sale.id === absentUserId)?.fullName;
  const overlapMessage = `${absentUserName ?? 'Sale nghỉ'} đã có lịch giao thay trùng với khoảng ngày này`;
  const dateError = hasOverlap ? overlapMessage : serverError;

  const today = startOfToday();
  // Không chọn ngày quá khứ; Từ ngày không vượt quá Đến ngày
  const fromDateDisabled: Matcher = (date) => date < today || (!!toDate && date > toDate);
  const isComplete =
    absentUserId !== undefined && substituteUserId !== undefined && !!fromDate && !!toDate;
  const canSave = isComplete && !hasOverlap && !isPending;

  // Đổi bất kỳ trường nào thì xoá lỗi server cũ
  const withClearError =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setServerError(undefined);
      setter(value);
    };

  const handleSave = () => {
    if (!canSave || !range || absentUserId === undefined || substituteUserId === undefined) return;
    setServerError(undefined);
    if (delegation) {
      updateMutation.mutate({
        id: delegation.id,
        data: {
          absentUserId,
          substituteUserId,
          ...range,
          note: note.trim() || undefined
        }
      });
      return;
    }
    createMutation.mutate({
      absentUserId,
      substituteUserId,
      ...range,
      note: note.trim() || undefined
    });
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !isPending && onOpenChange(nextOpen)}>
      <DialogContent
        disableOutsideClose
        className='flex max-h-[90vh] flex-col bg-card sm:max-w-lg'
      >
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Sửa giao thay' : 'Tạo giao thay'}</DialogTitle>
        </DialogHeader>

        <div className='min-h-0 flex-1 space-y-4 overflow-y-auto px-1 py-2'>
          <div className='space-y-2'>
            <Label>
              Sale nghỉ <span className='text-destructive'>*</span>
            </Label>
            <SaleSelect
              value={absentUserId}
              onChange={withClearError(setAbsentUserId)}
              options={absentOptions}
              placeholder='Tìm và chọn sale nghỉ'
              disabled={isEditing || !!defaultAbsentUser}
            />
          </div>

          <div className='space-y-2'>
            <Label>
              Sale thay thế <span className='text-destructive'>*</span>
            </Label>
            <SaleSelect
              value={substituteUserId}
              onChange={withClearError(setSubstituteUserId)}
              options={substituteOptions}
              placeholder='Tìm và chọn sale thay thế'
              // Chọn sale nghỉ trước thì mới chọn được người thay
              disabled={absentUserId === undefined || isEditLimited}
            />
          </div>

          <div className='space-y-2'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='substitute-from-date'>
                  Từ ngày <span className='text-destructive'>*</span>
                </Label>
                <DateField
                  id='substitute-from-date'
                  value={fromDate}
                  onChange={withClearError(setFromDate)}
                  invalid={!!dateError}
                  disabled={fromDateDisabled}
                  fieldDisabled={isEditLimited}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='substitute-to-date'>
                  Đến ngày <span className='text-destructive'>*</span>
                </Label>
                <DateField
                  id='substitute-to-date'
                  value={toDate}
                  onChange={withClearError(setToDate)}
                  invalid={!!dateError}
                  // Đến ngày từ Từ ngày trở đi, không giới hạn số ngày
                  disabled={{ before: fromDate ? max([fromDate, today]) : today }}
                  fieldDisabled={isToDateLocked}
                />
              </div>
            </div>
            {dateError && <p className='text-destructive text-sm'>{dateError}</p>}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='substitute-note'>Ghi chú</Label>
            <Textarea
              id='substitute-note'
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder='Ví dụ: Nghỉ phép năm'
              rows={3}
              className='text-sm'
            />
          </div>
        </div>

        <DialogFooter className='border-t pt-3'>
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
            onClick={handleSave}
            disabled={!canSave}
            isLoading={isPending}
            className='bg-primary text-white hover:bg-primary/90'
          >
            <Icons.check /> Lưu giao thay
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
