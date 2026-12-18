import { StatusBadge, STATUS_TONE, type StatusTone } from '@/components/status-badge';

interface KpiAchievementBadgeProps {
  rate: number | null;
  className?: string;
}

function getTone(rate: number): StatusTone {
  if (rate > 100) return STATUS_TONE.SUCCESS;
  if (rate > 50) return STATUS_TONE.INFO;
  return STATUS_TONE.DANGER;
}

export function KpiAchievementBadge({ rate, className }: KpiAchievementBadgeProps) {
  if (rate === null) return <span className='text-muted-foreground text-sm'>—</span>;

  return (
    <StatusBadge tone={getTone(rate)} className={className}>
      {rate}%
    </StatusBadge>
  );
}
