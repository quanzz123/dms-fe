import { useState, type ReactNode } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { TabsBar } from '@/components/ui/tabs-bar';
import { cn } from '@/lib/utils';

// Khung chung của panel chi tiết mở ngay dưới dòng của bảng:
// nằm thẳng trên nền trắng của dòng mở (viền xanh của dòng bao quanh), không vẽ thêm khung riêng.
//
// Format chuẩn (áp cho mọi panel):
// <DetailPanel><DetailPanelBody><DetailTabs tabs={[{ value: 'info', label: 'Thông tin', content: ... }, ...]} />
// - Luôn có thanh tab, tab đầu là "Thông tin"; mỗi danh sách con là một tab, nhãn kèm số đếm "Người nhận (3)".
// - Tab Thông tin: <DetailInfoLayout aside={bản đồ/ảnh/tệp} actions={nút}> + <DetailSection title='Thông tin'>
//   + <DetailInfoList> các <DetailInfoRow> (nhãn trái, giá trị phải, kẻ ngang giữa dòng).
// - Cột trái (rộng hơn) chứa mọi thông tin chữ, kể cả Nội dung, lịch sử; cột phải chỉ bản đồ, ảnh, tệp.
// - Nút thao tác: cuối tab, dưới cả hai cột, canh phải; nút đỏ trước, nút xanh sau.

export function DetailPanel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn('min-w-0', className)}>{children}</section>;
}

export function DetailPanelBody({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn('space-y-6 p-5', className)}>{children}</div>;
}

// Một mục trong body: tiêu đề nhỏ + nội dung
export function DetailSection({
  title,
  action,
  className,
  children
}: {
  title?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn('min-w-0 space-y-3', className)}>
      {(title || action) && (
        <div className='flex items-center justify-between gap-3'>
          {title && <h4 className='text-sm font-semibold'>{title}</h4>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

// Ô số liệu phẳng trong body (không viền, không đổ bóng)
export function DetailStat({
  label,
  className,
  children
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('bg-muted/50 flex min-w-0 flex-col gap-1 rounded-lg p-3', className)}>
      <span className='text-muted-foreground text-xs'>{label}</span>
      <div className='flex flex-col gap-1'>{children}</div>
    </div>
  );
}

// Giữ chỗ theo đúng format chuẩn: thanh tab, tiêu đề mục + nút, danh sách trường dạng dòng
export function DetailPanelSkeleton({ fieldCount = 5 }: { fieldCount?: number }) {
  return (
    <DetailPanel>
      <div className='space-y-4 p-5' aria-busy='true' aria-label='Đang tải chi tiết'>
        <div className='border-muted-foreground/25 flex gap-8 border-b pb-3'>
          <Skeleton className='h-5 w-20' />
          <Skeleton className='h-5 w-28' />
        </div>
        <div className='flex items-center justify-between gap-3'>
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-10 w-24' />
        </div>
        <div className='max-w-2xl divide-y border-y'>
          {Array.from({ length: fieldCount }, (_, i) => (
            <div
              key={i}
              className='grid grid-cols-[120px_1fr] gap-4 py-3.5 sm:grid-cols-[160px_1fr]'
            >
              <Skeleton className='h-4 w-24' />
              <Skeleton className={cn('h-4', i % 3 === 1 ? 'w-56' : 'w-36')} />
            </div>
          ))}
        </div>
      </div>
    </DetailPanel>
  );
}

// Giữ chỗ cho danh sách gạch dòng trong panel (lịch sử, đơn quá hạn...): dòng tiêu đề + dòng phụ,
// tuỳ chọn một giá trị bên phải, cùng khoảng cách với danh sách thật (divide-y, py-2)
export function DetailListSkeleton({
  count = 3,
  withTrailing = false
}: {
  count?: number;
  withTrailing?: boolean;
}) {
  return (
    <ul className='flex flex-col divide-y' aria-busy='true'>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className='flex flex-col gap-1.5 py-2 first:pt-0'>
          <div className='flex items-center justify-between gap-2'>
            <Skeleton className={cn('h-4', i % 2 ? 'w-32' : 'w-44')} />
            {withTrailing && <Skeleton className='h-4 w-20' />}
          </div>
          <Skeleton className='h-3 w-36' />
        </li>
      ))}
    </ul>
  );
}

export function DetailPanelError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <DetailPanel className='flex min-h-40 flex-col items-center justify-center gap-3 p-6 text-center'>
      <Icons.warning className='text-destructive size-5' aria-hidden='true' />
      <p className='text-sm font-medium'>{message}</p>
      {onRetry && (
        <Button variant='outline' size='sm' onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </DetailPanel>
  );
}

export interface DetailTabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  // Ẩn tab theo điều kiện (ví dụ chỉ hiện "Người nhận" khi thông báo đã gửi)
  hidden?: boolean;
}

// Thanh tab + nội dung từng tab của panel chi tiết; tự giữ tab đang mở
export function DetailTabs({
  tabs,
  'aria-label': ariaLabel,
  trailing,
  defaultValue
}: {
  tabs: DetailTabItem[];
  'aria-label': string;
  // Nội dung cùng hàng bên phải thanh tab
  trailing?: ReactNode;
  defaultValue?: string;
}) {
  const visible = tabs.filter((tab) => !tab.hidden);
  const [selected, setSelected] = useState(defaultValue ?? visible[0]?.value ?? '');
  // Tab đang mở bị ẩn (dữ liệu đổi) thì quay về tab đầu
  const value = visible.some((tab) => tab.value === selected)
    ? selected
    : (visible[0]?.value ?? '');

  return (
    <Tabs value={value} onValueChange={setSelected} className='min-h-0 flex-1 gap-5'>
      <TabsBar
        tabs={visible.map(({ value: tabValue, label }) => ({ value: tabValue, label }))}
        aria-label={ariaLabel}
        trailing={trailing}
      />
      {visible.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className='min-w-0 space-y-6'>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

// Bố cục tab Thông tin: cột trái (rộng hơn) chứa mọi thông tin chữ: các dòng, nội dung, lịch sử.
// `aside` (cột phải, hẹp hơn) chỉ cho phần nhìn: bản đồ, ảnh, tệp đính kèm. Không có thì một cột
// `actions`: hàng nút ở cuối cùng của tab, nằm dưới cả hai cột và canh phải (giống POS)
export function DetailInfoLayout({
  children,
  aside,
  actions
}: {
  children: ReactNode;
  aside?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className='min-w-0 space-y-6'>
      {aside ? (
        <div className='grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'>
          <div className='min-w-0 space-y-6'>{children}</div>
          <div className='min-w-0 space-y-6 lg:border-l lg:pl-6'>{aside}</div>
        </div>
      ) : (
        <div className='min-w-0 space-y-6'>{children}</div>
      )}
      {actions && <DetailActions>{actions}</DetailActions>}
    </div>
  );
}

// Danh sách trường dạng dòng: nhãn trái, giá trị phải, kẻ ngang giữa các dòng
export function DetailInfoList({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return <dl className={cn('max-w-2xl divide-y border-y', className)}>{children}</dl>;
}

export function DetailInfoRow({
  label,
  className,
  children
}: {
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const isEmpty = children === null || children === undefined || children === '';
  return (
    <div
      className={cn(
        'grid grid-cols-[120px_minmax(0,1fr)] items-baseline gap-4 py-3 sm:grid-cols-[160px_minmax(0,1fr)]',
        className
      )}
    >
      <dt className='text-muted-foreground text-[15px]'>{label}:</dt>
      <dd className='text-[15px] font-medium break-words'>{isEmpty ? '—' : children}</dd>
    </div>
  );
}

// Lưới trường dạng ô: nhãn phía trên, giá trị phía dưới, kẻ ngang dưới mỗi ô (3 cột từ `sm`)
export function DetailInfoGrid({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return <dl className={cn('grid gap-x-6 sm:grid-cols-3', className)}>{children}</dl>;
}

export function DetailInfoCell({
  label,
  className,
  children
}: {
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const isEmpty = children === null || children === undefined || children === '';
  return (
    <div className={cn('min-w-0 space-y-1 border-b py-3', className)}>
      <dt className='text-muted-foreground text-sm'>{label}</dt>
      <dd className='text-[15px] font-medium break-words'>{isEmpty ? '—' : children}</dd>
    </div>
  );
}

// Hàng nút thao tác: truyền qua `actions` của DetailInfoLayout để luôn nằm cuối tab, dưới cả hai cột, canh phải.
// Màu: Cập nhật / Tạo / Gửi dùng `default` (xanh primary), Huỷ / Xoá / Từ chối dùng `destructive` (đỏ).
// Thứ tự trong nhóm: nút đỏ đứng trước (bên trái), nút xanh cuối cùng
export function DetailActions({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('flex flex-wrap items-center justify-end gap-2', className)}>{children}</div>
  );
}
