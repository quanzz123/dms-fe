import { Icons } from '@/components/icons';

export function FeatureInDevelopment() {
  return (
    <div className='flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-3 text-center'>
      <div className='bg-muted flex size-14 items-center justify-center rounded-full'>
        <Icons.settings className='text-muted-foreground size-7' />
      </div>
      <h2 className='text-lg font-semibold text-foreground'>Chức năng đang được phát triển</h2>
      <p className='text-muted-foreground text-sm'>Vui lòng quay lại sau.</p>
    </div>
  );
}
