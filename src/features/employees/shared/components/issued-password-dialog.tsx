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
import { Input } from '@/components/ui/input';

interface IssuedPasswordDialogProps {
  employeeName: string;
  /** Mật khẩu tạm vừa cấp; null khi đóng */
  password: string | null;
  onClose: () => void;
}

// Hiện mật khẩu tạm vừa cấp: ẩn mặc định, có nút hiện/ẩn và sao chép
export function IssuedPasswordDialog({
  employeeName,
  password,
  onClose
}: IssuedPasswordDialogProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (password === null) setVisible(false);
  }, [password]);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      toast.success('Đã sao chép mật khẩu');
    } catch {
      toast.error('Không thể sao chép mật khẩu');
    }
  };

  return (
    <Dialog open={password !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent disableOutsideClose className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Đã cấp mật khẩu mới</DialogTitle>
          <DialogDescription>
            Mật khẩu tạm của nhân viên {employeeName}. Hãy sao chép và gửi cho nhân viên, mật khẩu
            sẽ không hiển thị lại sau khi đóng.
          </DialogDescription>
        </DialogHeader>

        <div className='relative px-1 py-2'>
          <Input
            readOnly
            type={visible ? 'text' : 'password'}
            value={password ?? ''}
            aria-label='Mật khẩu tạm'
            autoComplete='off'
            className='pr-20'
          />
          <div className='absolute top-1/2 right-2 flex -translate-y-1/2 items-center'>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              className='size-7'
              aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              aria-pressed={visible}
              onClick={() => setVisible((value) => !value)}
            >
              {visible ? <Icons.eyeOff /> : <Icons.eye />}
            </Button>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              className='size-7'
              aria-label='Sao chép mật khẩu'
              onClick={handleCopy}
            >
              <Icons.copy />
            </Button>
          </div>
        </div>

        <DialogFooter className='border-t pt-3'>
          <Button type='button' onClick={onClose}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
