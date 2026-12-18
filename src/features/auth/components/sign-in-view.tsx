import UserAuthForm from './user-auth-form';
import logoSaleOne from '@/assets/logo/logoSaleOne.png';

// Các điểm ghé trên đường tuyến trang trí của nền (toạ độ theo viewBox 1440x900)
const ROUTE_STOPS = [
  [120, 720],
  [430, 560],
  [1010, 300],
  [1320, 170]
];

// Nền trang: một đường tuyến nét đứt chạy chéo màn hình nối các điểm ghé, màu primary rất nhạt
function RouteBackdrop() {
  return (
    <svg
      viewBox='0 0 1440 900'
      preserveAspectRatio='xMidYMid slice'
      fill='none'
      aria-hidden='true'
      className='text-primary pointer-events-none absolute inset-0 size-full'
    >
      <path
        d='M-40 800 C 80 760, 60 700, 120 720 S 300 600, 430 560 S 640 620, 760 470 S 900 280, 1010 300 S 1220 230, 1320 170 S 1480 60, 1520 40'
        stroke='currentColor'
        strokeOpacity='0.18'
        strokeWidth='3'
        strokeDasharray='2 14'
        strokeLinecap='round'
      />
      {ROUTE_STOPS.map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r='22' fill='currentColor' fillOpacity='0.06' />
          <circle cx={cx} cy={cy} r='7' fill='currentColor' fillOpacity='0.22' />
        </g>
      ))}
    </svg>
  );
}

// Trang đăng nhập: một khung trắng gọn giữa màn hình, nền xám nhạt có đường tuyến trang trí
export default function SignInViewPage() {
  return (
    <div className='bg-muted relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 py-10'>
      <RouteBackdrop />
      {/* Quầng sáng primary phía sau khung đăng nhập */}
      <div
        aria-hidden='true'
        className='bg-primary/10 pointer-events-none absolute top-1/2 left-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl'
      />

      <div className='relative w-full max-w-[420px]'>
        <div className='bg-card rounded-2xl border p-8 shadow-[0_12px_40px_-12px_rgb(15_23_42/0.18)] sm:p-10'>
          <div className='mb-8 flex flex-col items-center gap-5 text-center'>
            <img src={logoSaleOne} alt='SaleOne' className='h-9 object-contain' />
            <div className='space-y-1.5'>
              <h1 className='text-2xl font-semibold'>Đăng nhập</h1>
              <p className='text-muted-foreground text-[15px]'>Trang quản trị Nhựt Tùng DMS</p>
            </div>
          </div>
          <UserAuthForm />
        </div>
        <p className='text-muted-foreground mt-6 text-center text-xs'>
          Quản lý tuyến bán hàng, giao hàng và nhân viên
        </p>
      </div>
    </div>
  );
}
