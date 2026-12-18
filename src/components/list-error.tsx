import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';

// Khung lỗi tải danh sách, cùng kiểu với các trang khác
export function ListError({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
      <Icons.warning className='text-destructive size-6' aria-hidden='true' />
      <div>
        <p className='font-medium'>{title}</p>
        <p className='text-muted-foreground mt-1 text-sm'>Vui lòng kiểm tra kết nối và thử lại.</p>
      </div>
      <Button variant='outline' size='sm' onClick={onRetry}>
        Thử lại
      </Button>
    </div>
  );
}
