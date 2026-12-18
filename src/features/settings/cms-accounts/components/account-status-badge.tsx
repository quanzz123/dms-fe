import { STATUS_TONE, StatusBadge, type StatusTone } from '@/components/status-badge';
import type { AccountStatus } from '../api/types';
import { ACCOUNT_STATUS_LABEL } from '../constants';

const STATUS_BADGE_TONE: Record<AccountStatus, StatusTone> = {
  active: STATUS_TONE.SUCCESS,
  inactive: STATUS_TONE.DANGER
};

export function AccountStatusBadge({
  status,
  className
}: {
  status: AccountStatus;
  className?: string;
}) {
  return (
    <StatusBadge tone={STATUS_BADGE_TONE[status]} className={className}>
      {ACCOUNT_STATUS_LABEL[status]}
    </StatusBadge>
  );
}
