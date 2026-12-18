import { STATUS_TONE, StatusBadge, type StatusTone } from '@/components/status-badge';
import { DELEGATION_STATUS, type DelegationStatus } from '@/constants';

export const DELEGATION_STATUS_LABEL: Record<DelegationStatus, string> = {
  [DELEGATION_STATUS.UPCOMING]: 'Sắp tới',
  [DELEGATION_STATUS.ACTIVE]: 'Đang diễn ra',
  [DELEGATION_STATUS.ENDED]: 'Đã kết thúc',
  [DELEGATION_STATUS.CANCELLED]: 'Đã huỷ'
};

const BADGE_TONE: Record<DelegationStatus, StatusTone> = {
  [DELEGATION_STATUS.UPCOMING]: STATUS_TONE.INFO,
  [DELEGATION_STATUS.ACTIVE]: STATUS_TONE.SUCCESS,
  [DELEGATION_STATUS.ENDED]: STATUS_TONE.OTHER,
  [DELEGATION_STATUS.CANCELLED]: STATUS_TONE.DANGER
};

export function DelegationStatusBadge({ status }: { status: DelegationStatus }) {
  return (
    <StatusBadge tone={BADGE_TONE[status] ?? STATUS_TONE.OTHER}>
      {DELEGATION_STATUS_LABEL[status] ?? status}
    </StatusBadge>
  );
}
