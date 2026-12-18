import { STATUS_TONE, StatusBadge, type StatusTone } from '@/components/status-badge';
import { ROUTE_STATUS } from '@/constants';
import type { ApiRouteStatus } from '../api/types';

export const STATUS_CONFIG: Record<ApiRouteStatus, { label: string; tone: StatusTone }> = {
  [ROUTE_STATUS.ENDED]: { label: 'Kết thúc', tone: STATUS_TONE.SUCCESS },
  [ROUTE_STATUS.IN_PROGRESS]: { label: 'Đang thực hiện', tone: STATUS_TONE.INFO },
  [ROUTE_STATUS.NOT_STARTED]: { label: 'Chưa thực hiện', tone: STATUS_TONE.OTHER }
};

const FALLBACK = STATUS_CONFIG[ROUTE_STATUS.NOT_STARTED];

interface RouteStatusBadgeProps {
  status?: ApiRouteStatus | string;
  className?: string;
}

export function RouteStatusBadge({ status, className }: RouteStatusBadgeProps) {
  const key = String(status || '')
    .toLowerCase()
    .trim() as ApiRouteStatus;
  const config = STATUS_CONFIG[key];
  const label = config?.label ?? (status || FALLBACK.label);

  return (
    <StatusBadge tone={(config ?? FALLBACK).tone} className={className}>
      {label}
    </StatusBadge>
  );
}
