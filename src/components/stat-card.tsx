import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// Thẻ số liệu đặt trực tiếp trên trang (nền xám): khối trắng có viền như toolbar và bảng.
// Số liệu nằm bên trong panel chi tiết thì dùng DetailStat (phẳng, không viền).
export function StatCard({
  label,
  value,
  caption,
  valueClassName,
  className
}: {
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  valueClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn('bg-card flex min-w-0 flex-col gap-1 rounded-lg border p-4', className)}>
      <span className='text-muted-foreground text-sm'>{label}</span>
      <span className={cn('text-2xl font-semibold tabular-nums', valueClassName)}>{value}</span>
      {caption && <span className='text-muted-foreground text-xs'>{caption}</span>}
    </div>
  );
}
