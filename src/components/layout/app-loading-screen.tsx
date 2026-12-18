import appIcon from '@/assets/logo/SaleOne_icon_app.png?url';

// Màn chờ toàn trang khi vào web: khung dashboard chỉ dựng trên trình duyệt (ssr: false),
// nên trong lúc chờ hiện logo + tên ứng dụng + thanh tiến trình ở giữa màn hình.
export function AppLoadingScreen() {
  return (
    <div
      role='status'
      aria-live='polite'
      className='bg-background fixed inset-0 z-50 flex flex-col items-center justify-center gap-5'
    >
      <img src={appIcon} alt='' className='size-14 rounded-xl shadow-sm' />
      <div className='flex flex-col items-center gap-1 text-center'>
        <span className='text-lg font-semibold'>Nhựt Tùng DMS</span>
        <span className='text-muted-foreground text-sm'>Đang tải dữ liệu...</span>
      </div>
      <div className='bg-muted relative h-1 w-40 overflow-hidden rounded-full'>
        <div className='bg-primary animate-loading-bar absolute inset-y-0 w-1/3 rounded-full' />
      </div>
    </div>
  );
}

// Trang con của dashboard đang tải (sidebar thật vẫn hiện bên ngoài): thanh tiến trình mảnh trên đầu vùng nội dung
export function PageLoadingBar() {
  return (
    <div
      role='status'
      aria-label='Đang tải trang'
      className='relative h-0.5 w-full overflow-hidden'
    >
      <div className='bg-primary animate-loading-bar absolute inset-y-0 w-1/3 rounded-full' />
    </div>
  );
}
