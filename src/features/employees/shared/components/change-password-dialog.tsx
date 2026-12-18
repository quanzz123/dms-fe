import { useEffect, useState } from 'react';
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
import { Icons } from '@/components/icons';
import { scrollToFirstError } from '@/components/ui/form-context';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { getApiErrorMessage } from '@/lib/api-error';
import { changePasswordSchema, type ChangePasswordFormValues } from '../schemas/change-password';

const CONTROL_CLASS = 'h-10';
const FORM_ID = 'employee-change-password-form';

const DEFAULT_VALUES: ChangePasswordFormValues = { password: '', confirmPassword: '' };

interface ChangePasswordDialogProps {
  employeeName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (newPassword: string) => Promise<void>;
}

// Modal đặt lại mật khẩu dùng chung cho nhân viên kinh doanh và nhân viên giao hàng
export function ChangePasswordDialog({
  employeeName,
  open,
  onOpenChange,
  onSubmit
}: ChangePasswordDialogProps) {
  const [isPending, setIsPending] = useState(false);

  const form = useAppForm({
    defaultValues: DEFAULT_VALUES,
    // onSubmit để bấm Lưu ngay khi mở form vẫn chạy validate
    validators: { onChange: changePasswordSchema, onSubmit: changePasswordSchema },
    // Focus vào ô lỗi đầu tiên khi submit không hợp lệ
    onSubmitInvalid: () => scrollToFirstError(),
    onSubmit: async ({ value }) => {
      setIsPending(true);
      try {
        await onSubmit(value.password);
        toast.success('Đã đặt lại mật khẩu');
        onOpenChange(false);
      } catch (error) {
        // Giữ modal mở để nhập lại
        toast.error(getApiErrorMessage(error, 'Không thể đặt lại mật khẩu'));
      } finally {
        setIsPending(false);
      }
    }
  });
  const { FormTextField } = useFormFields<ChangePasswordFormValues>();

  useEffect(() => {
    if (!open) form.reset(DEFAULT_VALUES);
  }, [form, open]);

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !isPending && onOpenChange(nextOpen)}>
      <DialogContent disableOutsideClose className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Đặt lại mật khẩu</DialogTitle>
          <DialogDescription>Nhập mật khẩu mới cho nhân viên {employeeName}.</DialogDescription>
        </DialogHeader>

        <form.AppForm>
          <form.Form id={FORM_ID} className='space-y-4 px-1 py-2'>
            <FormTextField
              name='password'
              label='Mật khẩu mới'
              required
              type='password'
              showPasswordToggle
              autoComplete='new-password'
              placeholder='Nhập mật khẩu mới'
              className={CONTROL_CLASS}
            />
            <FormTextField
              name='confirmPassword'
              label='Nhập lại mật khẩu mới'
              required
              type='password'
              showPasswordToggle
              autoComplete='new-password'
              placeholder='Nhập lại mật khẩu mới'
              className={CONTROL_CLASS}
            />
          </form.Form>
        </form.AppForm>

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
            type='submit'
            form={FORM_ID}
            isLoading={isPending}
            className='bg-primary text-white hover:bg-primary/90'
          >
            <Icons.check /> Lưu mật khẩu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
