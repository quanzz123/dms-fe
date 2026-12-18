import { ROUTE_END_KIND } from '@/constants';
import type { ApiRouteEndKind, SaleRouteDetail } from '../api/types';
import { DetailStat } from '@/components/detail/detail-panel';

interface SaleRouteDetailMetricsProps {
  route: SaleRouteDetail;
}

export const END_KIND_LABEL: Record<ApiRouteEndKind, string> = {
  [ROUTE_END_KIND.COMPLETED]: 'Ghé đủ điểm',
  [ROUTE_END_KIND.BY_SALE]: 'Sale bấm kết thúc',
  [ROUTE_END_KIND.BY_SYSTEM]: 'Hệ thống tự kết thúc'
};

export function SaleRouteDetailMetrics({ route }: SaleRouteDetailMetricsProps) {
  const { progress, skippedCount } = route;

  return (
    <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
      <MetricCard label='Đã ghé'>
        <span className='text-2xl font-semibold'>
          {progress?.done ?? 0}/{progress?.total ?? 0}
        </span>
      </MetricCard>

      <MetricCard label='Không ghé'>
        <span className='text-destructive text-2xl font-semibold'>{skippedCount ?? 0}</span>
        {route.pendingReasonCount > 0 && (
          <span className='text-xs text-muted-foreground'>
            {route.pendingReasonCount} chưa có lý do
          </span>
        )}
      </MetricCard>

      <MetricCard label='Đơn trong tuyến'>
        <span className='text-2xl font-semibold'>{route.orderCount ?? 0}</span>
      </MetricCard>

      <MetricCard label='Đã đánh giá'>
        <span className='text-2xl font-semibold'>{route.reviewedCount ?? 0}</span>
      </MetricCard>
    </div>
  );
}

function MetricCard({ label, children }: { label: string; children: React.ReactNode }) {
  return <DetailStat label={label}>{children}</DetailStat>;
}
