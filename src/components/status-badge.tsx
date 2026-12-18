import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const STATUS_TONE = {
  DANGER: 'danger',
  WARNING: 'warning',
  SUCCESS: 'success',
  INFO: 'info',
  OTHER: 'other'
} as const;
export type StatusTone = (typeof STATUS_TONE)[keyof typeof STATUS_TONE];

// Màu nền và chữ theo tone, dùng chung cho mọi badge trạng thái.
// Nền đậm hơn mức -50 để nhìn rõ trên cả nền trắng của bảng lẫn nền xám của panel.
const TONE_CLASS: Record<StatusTone, string> = {
  [STATUS_TONE.DANGER]: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  [STATUS_TONE.WARNING]: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  [STATUS_TONE.SUCCESS]:
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  [STATUS_TONE.INFO]: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  [STATUS_TONE.OTHER]: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200'
};

interface StatusBadgeProps {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}

// Badge trạng thái duy nhất của CMS: hình viên thuốc, chữ 14px, không có chấm tròn phía trước
export function StatusBadge({ tone, children, className }: StatusBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn(
        'rounded-full border-transparent px-3 py-1 text-sm font-medium',
        TONE_CLASS[tone],
        className
      )}
    >
      {children}
    </Badge>
  );
}
