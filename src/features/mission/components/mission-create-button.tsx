import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { MissionEachPersonDialog } from './mission-each-person-dialog';
import { MissionFormDialog } from './mission-form-dialog';

type CreateDialog = 'single' | 'each-person' | null;

// Nút tạo nhiệm vụ: chọn kiểu tạo rồi mở dialog tương ứng
export function MissionCreateButton() {
  const [dialog, setDialog] = useState<CreateDialog>(null);
  const close = (open: boolean) => !open && setDialog(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className='gap-1.5 text-[15px]'>
            <Icons.add className='size-4' />
            <span>Tạo nhiệm vụ</span>
            <Separator
              orientation='vertical'
              className='mx-0.5 h-4 bg-primary-foreground/30 data-[orientation=vertical]:h-4'
            />
            <Icons.chevronDown className='size-4 opacity-70' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-72'>
          <DropdownMenuItem className='cursor-pointer py-2.5' onSelect={() => setDialog('single')}>
            <div className='flex flex-col gap-1'>
              <span className='text-sm font-medium leading-tight'>Một việc cho nhiều người</span>
              <span className='text-xs text-muted-foreground leading-normal'>
                Cùng một nội dung, giao cả nhóm hoặc chọn nhiều người
              </span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem
            className='cursor-pointer py-2.5'
            onSelect={() => setDialog('each-person')}
          >
            <div className='flex flex-col gap-1'>
              <span className='text-sm font-medium leading-tight'>Mỗi người một việc</span>
              <span className='text-xs text-muted-foreground leading-normal'>
                Nhập nhiều dòng, mỗi dòng 1 người và 1 việc
              </span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <MissionFormDialog open={dialog === 'single'} onOpenChange={close} />
      <MissionEachPersonDialog open={dialog === 'each-person'} onOpenChange={close} />
    </>
  );
}
