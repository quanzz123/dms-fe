import { STATUS_TONE, StatusBadge, type StatusTone } from '@/components/status-badge';
import { RETURN_STATUS, type ReturnStatus } from '@/constants';
import { RETURN_STATUS_LABEL } from '../constants';

const STATUS_TONE_MAP: Record<ReturnStatus, StatusTone> = {
  [RETURN_STATUS.PENDING]: STATUS_TONE.WARNING,
  [RETURN_STATUS.PROCESSED]: STATUS_TONE.SUCCESS,
  [RETURN_STATUS.REJECTED]: STATUS_TONE.DANGER
};

export function ReturnStatusBadge({
  status,
  className
}: {
  status: ReturnStatus;
  className?: string;
}) {
  return (
    <StatusBadge tone={STATUS_TONE_MAP[status]} className={className}>
      {RETURN_STATUS_LABEL[status]}
    </StatusBadge>
  );
}
