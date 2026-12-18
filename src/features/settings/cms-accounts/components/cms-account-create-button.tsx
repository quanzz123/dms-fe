import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { CmsAccountFormDialog } from './cms-account-form-dialog';

// Nút "Thêm tài khoản" ở góc phải tiêu đề trang Tài khoản
export function CmsAccountCreateButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='size-4' /> Thêm tài khoản
      </Button>
      <CmsAccountFormDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
