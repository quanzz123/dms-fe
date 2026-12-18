import { Icons } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// Card thông tin (cột 1/3): chính card là khối info gồm icon + tiêu đề + nội dung
export function EffectiveTimeNoticeCard() {
  return (
    <Alert className='rounded-lg border-blue-200 bg-blue-50 p-4 text-primary'>
      <Icons.info aria-hidden='true' />
      <AlertTitle className='line-clamp-none text-base'>Áp dụng từ 00:00 ngày hôm sau</AlertTitle>
      <AlertDescription className='text-sm text-primary'>
        <p>
          Thay đổi có hiệu lực cho App Sale từ 00:00 hôm sau, không ảnh hưởng tuyến và lượt ghé đang
          diễn ra hôm nay
        </p>
      </AlertDescription>
    </Alert>
  );
}
