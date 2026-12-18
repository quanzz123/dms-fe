import { useState } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api-error';
import { EMPLOYEE_STATUS, type EmployeeStatus } from '../constants';
import { ChangePasswordDialog } from './change-password-dialog';
import { IssuedPasswordDialog } from './issued-password-dialog';

// Hai thao tác với tài khoản nhân viên, đặt ở đầu panel hồ sơ để luôn thấy ở mọi tab:
// ngừng hoạt động / kích hoạt (có hỏi lại) và đặt lại mật khẩu
export function EmployeeAccountActions({
  fullName,
  status,
  hasPassword,
  onChangePassword,
  onIssuePassword,
  onToggleStatus
}: {
  fullName: string;
  status: EmployeeStatus;
  /** Chưa cấp mật khẩu: chỉ hiện "Cấp mật khẩu". Đã cấp: chỉ hiện "Đặt lại mật khẩu" */
  hasPassword: boolean;
  onChangePassword: (newPassword: string) => Promise<void>;
  /** Cấp mật khẩu tạm ngẫu nhiên, trả về mật khẩu để hiển thị */
  onIssuePassword: () => Promise<string>;
  onToggleStatus: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [issueConfirmOpen, setIssueConfirmOpen] = useState(false);
  const [isIssuing, setIsIssuing] = useState(false);
  const [issuedPassword, setIssuedPassword] = useState<string | null>(null);
  const actionLabel = status === EMPLOYEE_STATUS.ACTIVE ? 'Ngừng hoạt động' : 'Kích hoạt';

  const handleIssuePassword = async () => {
    setIsIssuing(true);
    try {
      setIssuedPassword(await onIssuePassword());
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cấp mật khẩu'));
    } finally {
      setIsIssuing(false);
    }
  };

  return (
    <>
      <Button
        variant={status === EMPLOYEE_STATUS.ACTIVE ? 'destructive' : 'outline'}
        onClick={() => setConfirmOpen(true)}
      >
        {actionLabel}
      </Button>

      {hasPassword ? (
        <Button onClick={() => setPasswordOpen(true)}>Đặt lại mật khẩu</Button>
      ) : (
        <Button variant='outline' isLoading={isIssuing} onClick={() => setIssueConfirmOpen(true)}>
          Cấp mật khẩu
        </Button>
      )}
      <IssuedPasswordDialog
        employeeName={fullName}
        password={issuedPassword}
        onClose={() => setIssuedPassword(null)}
      />

      <AlertDialog open={issueConfirmOpen} onOpenChange={setIssueConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận cấp mật khẩu</AlertDialogTitle>
            <AlertDialogDescription>
              Hệ thống sẽ tạo mật khẩu ngẫu nhiên cho nhân viên {fullName}. Mật khẩu hiện tại sẽ
              không còn dùng được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleIssuePassword}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ChangePasswordDialog
        employeeName={fullName}
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        onSubmit={onChangePassword}
      />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận {actionLabel.toLowerCase()}</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn {actionLabel.toLowerCase()} nhân viên {fullName}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={onToggleStatus}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
