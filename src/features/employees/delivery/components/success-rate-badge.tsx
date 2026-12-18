import { StatusBadge, STATUS_TONE, type StatusTone } from '@/components/status-badge';

interface SuccessRateBadgeProps {
  rate: number | null;
  className?: string;
}

function getTone(rate: number): StatusTone {
  if (rate >= 95) return STATUS_TONE.SUCCESS;
  if (rate >= 80) return STATUS_TONE.INFO;
  return STATUS_TONE.DANGER;
}

export function SuccessRateBadge({ rate, className }: SuccessRateBadgeProps) {
  if (rate === null) return <span className='text-muted-foreground text-sm'>—</span>;

  return (
    <StatusBadge tone={getTone(rate)} className={className}>
      {rate}%
    </StatusBadge>
  );
}
