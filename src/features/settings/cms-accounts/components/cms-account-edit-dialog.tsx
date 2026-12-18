import { useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
import { currentUserQueryOptions, userKeys } from '@/features/users/api/queries';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  changeAccountPasswordMutation,
  changeMyPasswordMutation,
  updateAccountMutation
} from '../api/mutations';
import { accountQueryOptions } from '../api/queries';
import type { Account } from '../api/types';
import {
  createUpdateCmsAccountSchema,
  type UpdateCmsAccountFormValues
} from '../schemas/cms-account';

const CONTROL_CLASS = 'h-10';

function toFormValues(account: Account): UpdateCmsAccountFormValues {
  return {
    fullName: account.fullName,
    email: account.email,
    phoneNumber: account.phoneNumber ?? '',
    currentPassword: '',
    password: '',
    confirmPassword: ''
  };
}

interface CmsAccountEditDialogProps {
  account: Account;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Cập nhật thông tin (PUT /admin/accounts/{id}) và đổi mật khẩu nếu có nhập mật khẩu mới.
// Render kèm `key={account.id}` để form được khởi tạo lại theo từng tài khoản.
export function CmsAccountEditDialog({
  account: listAccount,
  open,
  onOpenChange
}: CmsAccountEditDialogProps) {
  // Lấy dữ liệu mới nhất từ API khi mở dialog; trong lúc tải dùng tạm dữ liệu từ danh sách
  const accountQuery = useQuery({ ...accountQueryOptions(listAccount.id), enabled: open });
  const account = accountQuery.data ?? listAccount;

  const currentUserQuery = useQuery(currentUserQueryOptions());
  const isSelf =
    !!currentUserQuery.data?.email &&
    currentUserQuery.data.email.toLowerCase() === account.email.toLowerCase();
  const schema = useMemo(
    () => createUpdateCmsAccountSchema({ requireCurrentPassword: isSelf }),
    [isSelf]
  );

  const queryClient = useQueryClient();
  const updateAccount = useMutation(updateAccountMutation);
  // Tự đổi mật khẩu của mình: /auth/change-password; đổi cho người khác: /admin/accounts/{id}/password
  const changeMyPassword = useMutation(changeMyPasswordMutation);
  const changeAccountPassword = useMutation(changeAccountPasswordMutation);
  const isPending =
    updateAccount.isPending || changeMyPassword.isPending || changeAccountPassword.isPending;

  const form = useAppForm({
    defaultValues: toFormValues(account),
    // onSubmit để bấm Lưu ngay khi mở form vẫn chạy validate
    validators: { onChange: schema, onSubmit: schema },
    // Focus vào ô lỗi đầu tiên khi submit không hợp lệ
    onSubmitInvalid: () => scrollToFirstError(),
    onSubmit: async ({ value }) => {
      // Schema chỉ validate chứ không biến đổi giá trị nên cần trim thủ công
      const fullName = value.fullName.trim();
      const email = value.email.trim();
      const phoneNumber = value.phoneNumber.trim();
      const profileChanged =
        fullName !== account.fullName ||
        email !== account.email ||
        phoneNumber !== (account.phoneNumber ?? '');
      const passwordChanged = value.password !== '';

      if (!profileChanged && !passwordChanged) {
        toast.info('Không có thay đổi nào để lưu');
        onOpenChange(false);
        return;
      }

      try {
        if (profileChanged) {
          await updateAccount.mutateAsync({
            id: account.id,
            values: { fullName, email, phoneNumber: phoneNumber || undefined }
          });
          // Sửa chính mình: làm mới thông tin người dùng hiện tại để menu tài khoản ở chân sidebar cập nhật theo
          if (isSelf) void queryClient.invalidateQueries({ queryKey: userKeys.current() });
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Không thể cập nhật tài khoản'));
        return;
      }

      try {
        if (passwordChanged) {
          if (isSelf) {
            await changeMyPassword.mutateAsync({
              currentPassword: value.currentPassword,
              newPassword: value.password
            });
          } else {
            await changeAccountPassword.mutateAsync({
              id: account.id,
              values: { password: value.password }
            });
          }
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Không thể đổi mật khẩu'));
        return;
      }

      toast.success('Cập nhật tài khoản thành công');
      onOpenChange(false);
    }
  });
  const { FormTextField } = useFormFields<UpdateCmsAccountFormValues>();

  // Reset khi đóng, và nạp lại khi dữ liệu từ API về (account đổi tham chiếu khi dữ liệu thực sự đổi)
  useEffect(() => {
    form.reset(toFormValues(account));
  }, [account, form, open]);

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !isPending && onOpenChange(nextOpen)}>
      <DialogContent disableOutsideClose className='flex max-h-[90vh] flex-col sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Chỉnh sửa tài khoản CMS</DialogTitle>
          <DialogDescription>Cập nhật thông tin tài khoản bên dưới.</DialogDescription>
        </DialogHeader>

        <div className='min-h-0 flex-1 overflow-y-auto'>
          <form.AppForm>
            <form.Form id='cms-account-edit-form' className='space-y-4 px-1 py-2'>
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

              <section className='space-y-4 border-t pt-4'>
                <h3 className='text-sm font-semibold'>Đổi mật khẩu</h3>
                <p className='text-muted-foreground text-xs'>
                  Để trống nếu không muốn đổi mật khẩu.
                </p>
                {/* Chỉ cần mật khẩu hiện tại khi tự đổi mật khẩu của chính mình */}
                {isSelf && (
                  <FormTextField
                    name='currentPassword'
                    label='Mật khẩu hiện tại'
                    type='password'
                    showPasswordToggle
                    autoComplete='current-password'
                    placeholder='Nhập mật khẩu hiện tại'
                    className={CONTROL_CLASS}
                  />
                )}
                <FormTextField
                  name='password'
                  label='Mật khẩu mới'
                  type='password'
                  showPasswordToggle
                  autoComplete='new-password'
                  placeholder='Nhập mật khẩu mới'
                  className={CONTROL_CLASS}
                />
                <FormTextField
                  name='confirmPassword'
                  label='Nhập lại mật khẩu mới'
                  type='password'
                  showPasswordToggle
                  autoComplete='new-password'
                  placeholder='Nhập lại mật khẩu mới'
                  className={CONTROL_CLASS}
                />
              </section>
            </form.Form>
          </form.AppForm>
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
            type='submit'
            form='cms-account-edit-form'
            isLoading={isPending}
            className='bg-primary text-white hover:bg-primary/90'
          >
            <Icons.check /> Lưu thay đổi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
