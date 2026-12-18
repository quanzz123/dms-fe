import { useEffect } from 'react';
import { useStore } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { STATUS_TONE, StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  DIALOG_FIXED_LAYOUT,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFixedFooter,
  DialogFixedHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { scrollToFirstError } from '@/components/ui/form-context';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { getApiErrorMessage } from '@/lib/api-error';
import { setBulkSalesKpiTargetsMutation, setSalesKpiTargetsMutation } from '../api/mutations';
import type { SalesEmployee, SalesEmployeeKpi } from '../api/types';
import { MonthPicker } from './month-picker';
import { getCurrentMonthStart, kpiFormSchema, type KpiFormValues } from '../schemas/kpi';

const FORM_ID = 'sales-employee-kpi-form';

interface SalesEmployeeKpiDialogProps {
  /** Dòng từ danh sách (GET /users/sales) hoặc nhân viên ở trang hồ sơ */
  employee: SalesEmployeeKpi | SalesEmployee | null;
  /** Đặt mục tiêu hàng loạt cho nhiều nhân viên (dùng khi không có `employee`) */
  employeeIds?: string[];
  /** Tên các nhân viên được chọn, hiển thị ở tiêu đề khi đặt hàng loạt */
  employeeNames?: string[];
  /** Bỏ một nhân viên khỏi danh sách đã chọn (id trong `employeeIds`), chỉ dùng khi đặt hàng loạt */
  onRemoveEmployee?: (id: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function SalesEmployeeKpiDialog({
  employee,
  employeeIds = [],
  employeeNames = [],
  onRemoveEmployee,
  open,
  onOpenChange,
  onSuccess
}: SalesEmployeeKpiDialogProps) {
  const target = toDialogEmployee(employee);
  const isBulk = !target && employeeIds.length > 0;

  const mutation = useMutation(setSalesKpiTargetsMutation);
  const bulkMutation = useMutation(setBulkSalesKpiTargetsMutation);

  const form = useAppForm({
    defaultValues: getDefaultValues(target),
    validators: { onSubmit: kpiFormSchema },
    // Focus vào ô lỗi đầu tiên khi submit không hợp lệ
    onSubmitInvalid: () => scrollToFirstError(),
    onSubmit: async ({ value }) => {
      const ids = target ? [target.id] : employeeIds;
      if (ids.length === 0) return;

      const revenueTarget = Number(value.targetKpi);
      // Để trống thì gửi null, không gửi chuỗi rỗng
      const visitTarget = value.targetStop === '' ? null : Number(value.targetStop);
      const newCustomerTarget =
        value.targetNewCustomer === '' ? null : Number(value.targetNewCustomer);
      // effectiveDate là ngày đầu tháng (yyyy-MM-dd), API nhận tháng dạng yyyy-MM
      const effectiveMonth = value.effectiveDate.slice(0, 7);
      const values = { effectiveMonth, revenueTarget, visitTarget, newCustomerTarget };

      // Lỗi thì giữ dialog và lựa chọn để người dùng bấm lưu lại
      try {
        if (isBulk) {
          await bulkMutation.mutateAsync({
            ...values,
            saleUserIds: ids.map(Number)
          });
        } else {
          await mutation.mutateAsync({ id: ids[0], values });
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Không thể lưu mục tiêu KPI'));
        return;
      }

      toast.success('Đặt mục tiêu KPI thành công');
      onOpenChange(false);
      onSuccess?.();
    }
  });

  useEffect(() => {
    if (!open) return;
    form.reset(getDefaultValues(toDialogEmployee(employee)));
  }, [employee, form, open]);

  const { FormNumericField } = useFormFields<KpiFormValues>();
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting);
  const isPending = isSubmitting || mutation.isPending || bulkMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !isPending && onOpenChange(nextOpen)}>
      <DialogContent disableOutsideClose className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-lg')}>
        <DialogFixedHeader>
          <DialogTitle className='flex flex-wrap items-center gap-2'>
            <span>Đặt mục tiêu</span>
          </DialogTitle>
          <DialogDescription>
            {isBulk ? (
              <span className='text-muted-foreground font-normal'>
                Áp dụng cho {employeeIds.length} nhân viên đã chọn
              </span>
            ) : (
              <>
                <span className='text-foreground font-medium'>{target?.name}</span>
              </>
            )}
          </DialogDescription>
        </DialogFixedHeader>

        <DialogBody>
          <div className='flex flex-col gap-4'>
            <form.AppForm>
              <form.Form id={FORM_ID} className='space-y-5'>
                <form.Field name='effectiveDate'>
                  {(field) => {
                    return (
                      <div
                        className='flex flex-col gap-2'
                        data-invalid={field.state.meta.errors.length > 0 || undefined}
                      >
                        <Label className='text-sm font-medium text-foreground'>Tháng áp dụng</Label>
                        <MonthPicker
                          value={field.state.value}
                          onChange={field.handleChange}
                          minValue={getCurrentMonthStart()}
                          disabled={isPending}
                        />
                        {field.state.meta.errors.length > 0 && (
                          <p className='text-destructive text-sm'>
                            {field.state.meta.errors.map(String).join(', ')}
                          </p>
                        )}
                      </div>
                    );
                  }}
                </form.Field>
                <FormNumericField
                  name='targetKpi'
                  label='Doanh thu thuần / tháng'
                  required
                  format='vnd'
                  placeholder='Nhập mục tiêu tháng'
                  className='rounded-md border-border'
                  disabled={isPending}
                />
                <div className='grid grid-cols-2 gap-3'>
                  <FormNumericField
                    name='targetStop'
                    label='Lượt ghé / tháng'
                    format='integer'
                    placeholder='Số lượt'
                    className='rounded-md border-border'
                    disabled={isPending}
                  />
                  <FormNumericField
                    name='targetNewCustomer'
                    label='Khách mới / tháng'
                    format='integer'
                    placeholder='Số lượng'
                    className='rounded-md border-border'
                    disabled={isPending}
                  />
                </div>
              </form.Form>
            </form.AppForm>

            {isBulk && employeeNames.length > 0 && (
              <div className='flex flex-col gap-2 border-t border-border pt-4'>
                <Label className='text-sm font-medium text-foreground'>
                  Nhân viên đã chọn ({employeeNames.length})
                </Label>
                <ul className='flex flex-wrap gap-2'>
                  {employeeNames.map((name, index) => {
                    const id = employeeIds[index];
                    // Luôn giữ lại ít nhất một nhân viên để còn có người nhận mục tiêu
                    const canRemove = Boolean(onRemoveEmployee && id) && employeeNames.length > 1;
                    return (
                      <li key={id ?? index}>
                        <StatusBadge
                          tone={STATUS_TONE.INFO}
                          className='max-w-full gap-1.5 rounded-full py-1 pr-1 pl-2.5 text-sm font-normal'
                        >
                          <span className='min-w-0 truncate'>{name}</span>
                          {canRemove && (
                            <button
                              type='button'
                              aria-label={`Bỏ chọn ${name}`}
                              disabled={isPending}
                              onClick={() => onRemoveEmployee?.(id)}
                              className='flex size-4 hover:bg-primary/10 shrink-0 items-center justify-center rounded-full disabled:pointer-events-none disabled:opacity-50'
                            >
                              <Icons.close className='size-3' aria-hidden='true' />
                            </button>
                          )}
                        </StatusBadge>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </DialogBody>

        <DialogFixedFooter>
          <Button
            type='button'
            variant='outline'
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </Button>
          <Button type='submit' form={FORM_ID} isLoading={isPending}>
            <Icons.circleCheck className='size-4' /> Lưu mục tiêu
          </Button>
        </DialogFixedFooter>
      </DialogContent>
    </Dialog>
  );
}

// Đặt cho một nhân viên thì hiển thị sẵn mục tiêu hiện tại; hàng loạt thì để trống
interface DialogEmployee {
  id: string;
  name: string;
  targetKpi?: number | null;
  targetStop?: number | null;
  targetNewCustomer?: number | null;
}

function toDialogEmployee(
  employee: SalesEmployeeKpi | SalesEmployee | null
): DialogEmployee | null {
  if (!employee) return null;
  if ('sale' in employee) {
    return {
      id: String(employee.sale.id),
      name: employee.sale.fullName,
      targetKpi: employee.revenueTarget,
      targetStop: employee.visitTarget,
      targetNewCustomer: employee.newCustomerTarget
    };
  }
  return { id: String(employee.id), name: employee.fullName };
}

function getDefaultValues(employee: DialogEmployee | null): KpiFormValues {
  const toInput = (value: number | null | undefined) => (value ? String(value) : '');

  return {
    targetKpi: toInput(employee?.targetKpi),
    targetStop: toInput(employee?.targetStop),
    targetNewCustomer: toInput(employee?.targetNewCustomer),
    effectiveDate: getCurrentMonthStart()
  };
}
