import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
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
import { getApiErrorMessage } from '@/lib/api-error';
import { activateAccountMutation, deactivateAccountMutation } from '../api/mutations';
import type { Account } from '../api/types';

interface AccountStatusDialogProps {
  account: Account;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Xác nhận khoá (active -> inactive) hoặc mở khoá (inactive -> active) tài khoản
export function AccountStatusDialog({ account, open, onOpenChange }: AccountStatusDialogProps) {
  const isLocking = account.status === 'active';
  const actionLabel = isLocking ? 'Khoá' : 'Mở khoá';

  const mutation = useMutation({
    ...(isLocking ? deactivateAccountMutation : activateAccountMutation),
    onSuccess: () => {
      toast.success(`${actionLabel} tài khoản thành công`);
      onOpenChange(false);
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, `Không thể ${actionLabel.toLowerCase()} tài khoản`))
  });

  return (
    <AlertDialog open={open} onOpenChange={(next) => !mutation.isPending && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{actionLabel} tài khoản?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong className='text-foreground font-semibold'>{account.fullName}</strong> (
            {account.email}){' '}
            {isLocking
              ? 'sẽ bị đăng xuất ngay và không đăng nhập được CMS cho tới khi được mở khoá.'
              : 'sẽ có thể đăng nhập lại CMS.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>Huỷ</AlertDialogCancel>
          <Button
            variant={isLocking ? 'destructive' : 'default'}
            isLoading={mutation.isPending}
            onClick={() => mutation.mutate(account.id)}
          >
            {actionLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
