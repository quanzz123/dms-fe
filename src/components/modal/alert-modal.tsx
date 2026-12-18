import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  confirmVariant?: React.ComponentProps<typeof Button>['variant'];
}

export function AlertModal({
  isOpen,
  onClose,
  onConfirm,
  loading,
  title = 'Bạn chắc chắn chứ?',
  description = 'Thao tác này không thể hoàn tác.',
  confirmLabel = 'Tiếp tục',
  confirmVariant = 'destructive'
}: AlertModalProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <Modal title={title} description={description} isOpen={isOpen} onClose={onClose}>
      <div className='flex w-full items-center justify-end space-x-2 pt-6'>
        <Button disabled={loading} variant='outline' onClick={onClose}>
          Huỷ
        </Button>
        <Button isLoading={loading} variant={confirmVariant} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
