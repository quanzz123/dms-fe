import { STATUS_TONE, StatusBadge, type StatusTone } from '@/components/status-badge';
import { STOP_STATUS } from '@/constants';
import type { ApiStopStatus } from '../api/types';

const STOP_STATUS_CONFIG: Record<ApiStopStatus, { label: string; tone: StatusTone }> = {
  [STOP_STATUS.VISITED]: { label: 'Đã ghé', tone: STATUS_TONE.SUCCESS },
  [STOP_STATUS.GPS_EXCEPTION]: { label: 'Ngoại lệ GPS', tone: STATUS_TONE.WARNING },
  [STOP_STATUS.VISITING]: { label: 'Đang ghé', tone: STATUS_TONE.INFO },
  [STOP_STATUS.SKIPPED]: { label: 'Không ghé', tone: STATUS_TONE.DANGER },
  [STOP_STATUS.NOT_VISITED]: { label: 'Chưa ghé', tone: STATUS_TONE.OTHER }
};

export function VisitStatusBadge({ status }: { status: ApiStopStatus }) {
  const config = STOP_STATUS_CONFIG[status] ?? STOP_STATUS_CONFIG[STOP_STATUS.NOT_VISITED];
  return <StatusBadge tone={config.tone}>{config.label}</StatusBadge>;
}
