import type { ReactNode } from 'react';

// Khung trang lỗi / không tìm thấy: nền thẻ trắng phủ vùng nội dung, hình minh hoạ SVG, tiêu đề, mô tả, nút.
// Không hiện thông báo kỹ thuật cho người dùng (xem lỗi chi tiết trong console)
export function PageState({
  illustration,
  title,
  description,
  actions
}: {
  illustration: ReactNode;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <div className='flex min-h-[calc(100svh-2rem)] w-full flex-1 p-4 md:p-6'>
      <div className='bg-card flex w-full flex-1 items-center justify-center rounded-xl border p-6 shadow-xs'>
        <div className='flex w-full max-w-md flex-col items-center text-center'>
          {illustration}
          <h2 className='font-heading mt-6 text-2xl font-semibold'>{title}</h2>
          <p className='text-muted-foreground mt-2 text-[15px] leading-relaxed'>{description}</p>
          <div className='mt-7 flex flex-wrap justify-center gap-2'>{actions}</div>
        </div>
      </div>
    </div>
  );
}

// Hình trang lỗi: cửa sổ trình duyệt bị nứt đôi, có biển cảnh báo
export function ErrorIllustration() {
  return (
    <svg viewBox='0 0 240 170' className='h-auto w-60' aria-hidden='true' fill='none'>
      {/* Nền tròn mờ */}
      <ellipse cx='120' cy='152' rx='86' ry='10' className='fill-muted' />
      <circle cx='120' cy='82' r='70' className='fill-primary/5' />

      {/* Nửa trái cửa sổ */}
      <g transform='rotate(-4 70 80)'>
        <path
          d='M40 34 h72 l-8 20 l10 18 l-9 20 l8 22 l-6 14 H40 a8 8 0 0 1 -8 -8 V42 a8 8 0 0 1 8 -8z'
          className='fill-card stroke-border'
          strokeWidth='2'
        />
        <path d='M32 50 h76' className='stroke-border' strokeWidth='2' />
        <circle cx='42' cy='42' r='2.5' className='fill-destructive/70' />
        <circle cx='50' cy='42' r='2.5' className='fill-chart-4' />
        <circle cx='58' cy='42' r='2.5' className='fill-chart-2' />
        <rect x='42' y='62' width='44' height='6' rx='3' className='fill-muted' />
        <rect x='42' y='76' width='34' height='6' rx='3' className='fill-muted' />
        <rect x='42' y='90' width='40' height='6' rx='3' className='fill-muted' />
      </g>

      {/* Nửa phải cửa sổ */}
      <g transform='rotate(5 170 80)'>
        <path
          d='M126 34 h74 a8 8 0 0 1 8 8 v84 a8 8 0 0 1 -8 8 H126 l6 -14 l-8 -22 l9 -20 l-10 -18z'
          className='fill-card stroke-border'
          strokeWidth='2'
        />
        <path d='M130 50 h78' className='stroke-border' strokeWidth='2' />
        <rect x='140' y='62' width='50' height='6' rx='3' className='fill-muted' />
        <rect x='146' y='76' width='40' height='6' rx='3' className='fill-muted' />
        <rect x='140' y='90' width='48' height='6' rx='3' className='fill-muted' />
      </g>

      {/* Biển cảnh báo */}
      <path
        d='M120 92 l22 38 h-44z'
        className='fill-destructive stroke-card'
        strokeWidth='3'
        strokeLinejoin='round'
      />
      <path
        d='M120 106 v12'
        className='stroke-destructive-foreground'
        strokeWidth='3'
        strokeLinecap='round'
      />
      <circle cx='120' cy='124' r='1.8' className='fill-destructive-foreground' />

      {/* Tia nứt */}
      <path
        d='M116 22 l4 8 l-5 4'
        className='stroke-muted-foreground/50'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M132 16 l-2 9'
        className='stroke-muted-foreground/50'
        strokeWidth='2'
        strokeLinecap='round'
      />
    </svg>
  );
}

// Hình không tìm thấy trang: tờ giấy trống + kính lúp
export function NotFoundIllustration() {
  return (
    <svg viewBox='0 0 240 170' className='h-auto w-60' aria-hidden='true' fill='none'>
      <ellipse cx='120' cy='152' rx='86' ry='10' className='fill-muted' />
      <circle cx='120' cy='82' r='70' className='fill-primary/5' />

      {/* Tờ giấy */}
      <path
        d='M78 26 h56 l24 24 v86 a8 8 0 0 1 -8 8 H78 a8 8 0 0 1 -8 -8 V34 a8 8 0 0 1 8 -8z'
        className='fill-card stroke-border'
        strokeWidth='2'
      />
      <path d='M134 26 v18 a6 6 0 0 0 6 6 h18' className='stroke-border' strokeWidth='2' />
      <rect x='84' y='60' width='50' height='6' rx='3' className='fill-muted' />
      <rect x='84' y='74' width='38' height='6' rx='3' className='fill-muted' />
      <rect x='84' y='88' width='46' height='6' rx='3' className='fill-muted' />
      <rect x='84' y='102' width='30' height='6' rx='3' className='fill-muted' />

      {/* Kính lúp */}
      <circle cx='150' cy='104' r='22' className='fill-card stroke-primary' strokeWidth='5' />
      <path d='M166 120 l18 18' className='stroke-primary' strokeWidth='8' strokeLinecap='round' />
      <text
        x='150'
        y='111'
        textAnchor='middle'
        className='fill-primary font-heading'
        fontSize='18'
        fontWeight='700'
      >
        ?
      </text>
    </svg>
  );
}
