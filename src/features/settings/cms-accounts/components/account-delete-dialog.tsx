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
import { deleteAccountMutation } from '../api/mutations';
import type { Account } from '../api/types';

interface AccountDeleteDialogProps {
  account: Account;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Xác nhận xoá tài khoản CMS (DELETE /admin/accounts/{id})
export function AccountDeleteDialog({ account, open, onOpenChange }: AccountDeleteDialogProps) {
  const mutation = useMutation({
    ...deleteAccountMutation,
    onSuccess: () => {
      toast.success('Xoá tài khoản thành công');
      onOpenChange(false);
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể xoá tài khoản'))
  });

  return (
    <AlertDialog open={open} onOpenChange={(next) => !mutation.isPending && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xoá tài khoản?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong className='text-foreground font-semibold'>{account.fullName}</strong> (
            {account.email}) sẽ bị xoá khỏi hệ thống và không thể khôi phục.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>Huỷ</AlertDialogCancel>
          <Button
            variant='destructive'
            isLoading={mutation.isPending}
            onClick={() => mutation.mutate(account.id)}
          >
            Xoá
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
