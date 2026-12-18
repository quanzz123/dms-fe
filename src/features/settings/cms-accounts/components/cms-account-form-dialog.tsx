import { useEffect } from 'react';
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
import { Icons } from '@/components/icons';
import { scrollToFirstError } from '@/components/ui/form-context';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { getApiErrorMessage } from '@/lib/api-error';
import { createAccountMutation } from '../api/mutations';
import { createCmsAccountSchema, type CmsAccountFormValues } from '../schemas/cms-account';

const CONTROL_CLASS = 'h-10';

const EMPTY_VALUES: CmsAccountFormValues = {
  fullName: '',
  email: '',
  phoneNumber: '',
  password: '',
  confirmPassword: ''
};

interface CmsAccountFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CmsAccountFormDialog({ open, onOpenChange }: CmsAccountFormDialogProps) {
  const createMutation = useMutation({
    ...createAccountMutation,
    onSuccess: () => {
      toast.success('Tạo tài khoản thành công');
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể tạo tài khoản'));
    }
  });

  const form = useAppForm({
    defaultValues: EMPTY_VALUES,
    // onSubmit để bấm Lưu ngay khi mở form vẫn chạy validate
    validators: { onChange: createCmsAccountSchema, onSubmit: createCmsAccountSchema },
    // Focus vào ô lỗi đầu tiên khi submit không hợp lệ
    onSubmitInvalid: () => scrollToFirstError(),
    onSubmit: async ({ value }) => {
      const { confirmPassword: _confirmPassword, phoneNumber, ...rest } = value;
      // Số điện thoại không bắt buộc: để trống thì không gửi lên server
      const payload = phoneNumber ? { ...rest, phoneNumber } : rest;
      // Lỗi đã được toast trong onError của mutation
      await createMutation.mutateAsync(payload).catch(() => undefined);
    }
  });
  const { FormTextField } = useFormFields<CmsAccountFormValues>();

  useEffect(() => {
    if (!open) form.reset(EMPTY_VALUES);
  }, [form, open]);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => !createMutation.isPending && onOpenChange(nextOpen)}
    >
      <DialogContent disableOutsideClose className='flex max-h-[90vh] flex-col sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Tạo tài khoản CMS</DialogTitle>
          <DialogDescription>Admin đặt mặt khẩu ban đầu cho người dùng</DialogDescription>
        </DialogHeader>

        <div className='min-h-0 flex-1 overflow-y-auto'>
          <form.AppForm>
            <form.Form id='cms-account-form' className='space-y-4 px-1 py-2'>
              <FormTextField
                name='fullName'
                label='Họ tên'
                required
                placeholder='Nguyễn Văn An'
                maxLength={100}
                className={CONTROL_CLASS}
              />
              <FormTextField
                name='email'
                label='Email đăng nhập'
                required
                type='email'
                placeholder='an.nguyen@example.com'
                className={CONTROL_CLASS}
              />
              <FormTextField
                name='phoneNumber'
                label='Số điện thoại'
                type='tel'
                placeholder='0901234567'
                className={CONTROL_CLASS}
              />
              <FormTextField
                name='password'
                label='Mật khẩu ban đầu'
                required
                type='password'
                showPasswordToggle
                autoComplete='new-password'
                placeholder='Tối thiểu 8 ký tự'
                className={CONTROL_CLASS}
              />
              <FormTextField
                name='confirmPassword'
                label='Nhập lại mật khẩu'
                required
                type='password'
                showPasswordToggle
                autoComplete='new-password'
                placeholder='Nhập lại mật khẩu'
                className={CONTROL_CLASS}
              />
            </form.Form>
          </form.AppForm>
        </div>

        <DialogFooter className='border-t pt-3'>
          <Button
            type='button'
            variant='outline'
            disabled={createMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </Button>
          <Button
            type='submit'
            form='cms-account-form'
            isLoading={createMutation.isPending}
            className='bg-primary text-white hover:bg-primary/90'
          >
            <Icons.check /> Tạo tài khoản
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
