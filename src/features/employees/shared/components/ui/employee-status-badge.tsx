import { StatusBadge, STATUS_TONE, type StatusTone } from '@/components/status-badge';
import { EMPLOYEE_STATUS, EMPLOYEE_STATUS_LABEL, type EmployeeStatus } from '../../constants';

const STATUS_TONE_MAP: Record<EmployeeStatus, StatusTone> = {
  [EMPLOYEE_STATUS.ACTIVE]: STATUS_TONE.SUCCESS,
  [EMPLOYEE_STATUS.INACTIVE]: STATUS_TONE.DANGER
};

interface EmployeeStatusBadgeProps {
  status: EmployeeStatus;
  className?: string;
}

export function EmployeeStatusBadge({ status, className }: EmployeeStatusBadgeProps) {
  return (
    <StatusBadge tone={STATUS_TONE_MAP[status]} className={className}>
      {EMPLOYEE_STATUS_LABEL[status]}
    </StatusBadge>
  );
}
