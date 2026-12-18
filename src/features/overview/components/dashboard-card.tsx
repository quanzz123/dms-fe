import type { ReactNode } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { DashboardPart, DashboardPartError } from '../api/types';
import { changePercent, formatPercent } from '../utils';

// Khối trắng của trang Tổng quan: tiêu đề, mô tả ngắn, link "Xem tất cả" ở góc phải
export function DashboardCard({
  title,
  description,
  action,
  children,
  className
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('bg-card flex min-w-0 flex-col gap-4 rounded-lg border p-4', className)}>
      <header className='flex items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h2 className='text-base font-semibold'>{title}</h2>
          {description && <p className='text-muted-foreground text-sm'>{description}</p>}
        </div>
        {action && <div className='shrink-0 text-sm'>{action}</div>}
      </header>
      {children}
    </section>
  );
}

// Một phần của API bị lỗi (POS sập, quá hạn chờ...): chỉ khối này báo lỗi, các khối khác vẫn hiện
export function PartError({
  error,
  onRetry,
  className
}: {
  error: DashboardPartError;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center text-sm',
        className
      )}
    >
      <Icons.alertCircle className='text-destructive size-5' aria-hidden='true' />
      <p>{error.message}</p>
      <Button type='button' variant='outline' onClick={onRetry}>
        <Icons.refresh aria-hidden='true' />
        Thử lại
      </Button>
    </div>
  );
}

// Nội dung của một khối theo trạng thái phần API: đang tải lần đầu, lỗi, hoặc có dữ liệu
export function PartContent<T>({
  part,
  isLoading,
  onRetry,
  skeletonClassName = 'h-48',
  children
}: {
  part: DashboardPart<T> | undefined;
  isLoading: boolean;
  onRetry: () => void;
  skeletonClassName?: string;
  children: (data: T) => ReactNode;
}) {
  if (isLoading || !part) return <Skeleton className={cn('w-full', skeletonClassName)} />;
  if (part.error) return <PartError error={part.error} onRetry={onRetry} />;
  if (!part.data) return null;
  return <>{children(part.data)}</>;
}

// ▲ 12,3% / ▼ 4% so với kỳ trước. `inverse`: tăng là xấu (vd trả hàng)
export function Delta({
  current,
  previous,
  inverse = false
}: {
  current: number;
  previous: number;
  inverse?: boolean;
}) {
  const percent = changePercent(current, previous);
  if (percent === null) {
    return <span className='text-muted-foreground text-xs font-normal'>kỳ trước: 0</span>;
  }
  const isUp = percent > 0;
  const isGood = percent === 0 ? null : isUp !== inverse;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium',
        isGood === null && 'text-muted-foreground',
        isGood === true && 'text-emerald-600 dark:text-emerald-400',
        isGood === false && 'text-red-600 dark:text-red-400'
      )}
      title='So với kỳ trước, cùng số ngày'
    >
      {isUp ? (
        <Icons.trendingUp className='size-3.5' aria-hidden='true' />
      ) : percent < 0 ? (
        <Icons.trendingDown className='size-3.5' aria-hidden='true' />
      ) : null}
      {formatPercent(Math.abs(percent))}
    </span>
  );
}

// Thanh tiến độ mảnh, màu theo trạng thái
export function ProgressBar({
  value,
  tone = 'primary',
  marker
}: {
  value: number | null;
  tone?: 'primary' | 'warning' | 'danger' | 'success';
  // Vạch mốc (vd mức kỳ vọng tới hôm nay), 0–100
  marker?: number | null;
}) {
  const width = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div className='bg-muted relative h-2 w-full overflow-hidden rounded-full'>
      <div
        className={cn(
          'h-full rounded-full transition-all',
          tone === 'primary' && 'bg-primary',
          tone === 'success' && 'bg-emerald-500',
          tone === 'warning' && 'bg-amber-500',
          tone === 'danger' && 'bg-red-500'
        )}
        style={{ width: `${width}%` }}
      />
      {marker !== null && marker !== undefined && (
        <div
          className='bg-foreground/60 absolute inset-y-0 w-0.5'
          style={{ left: `${Math.min(100, marker)}%` }}
          aria-hidden='true'
        />
      )}
    </div>
  );
}
