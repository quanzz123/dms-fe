import { STATUS_TONE, StatusBadge } from '@/components/status-badge';
import type { DeliveryStatus } from '@/constants';
import { getDeliveryStatusConfig } from '../utils';

export function DeliveryStatusBadge({
  status,
  className
}: {
  status: DeliveryStatus;
  className?: string;
}) {
  const { label, tone } = getDeliveryStatusConfig(status);
  return (
    <StatusBadge tone={tone} className={className}>
      {label}
    </StatusBadge>
  );
}

export function PosSyncBadge({ synced, className }: { synced: boolean; className?: string }) {
  return (
    <StatusBadge tone={synced ? STATUS_TONE.SUCCESS : STATUS_TONE.WARNING} className={className}>
      {synced ? 'Đã đồng bộ POS' : 'Chưa đồng bộ POS'}
    </StatusBadge>
  );
}
