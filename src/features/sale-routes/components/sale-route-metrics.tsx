import { StatCard } from '@/components/stat-card';
import type { SaleRouteSummary } from '../api/types';

interface SaleRouteMetricsProps {
  data?: SaleRouteSummary;
}

// Số liệu tổng của các tuyến trong khoảng ngày đang lọc
export function SaleRouteMetrics({ data }: SaleRouteMetricsProps) {
  return (
    <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
      <StatCard
        label='Sale có tuyến'
        value={data ? `${data.saleCount}/${data.totalSaleCount}` : '—'}
      />
      <StatCard label='Điểm đã ghé' value={data ? `${data.visitedCount}/${data.stopCount}` : '—'} />
      <StatCard
        label='Điểm không ghé'
        value={data?.skippedCount ?? '—'}
        valueClassName='text-destructive'
      />
      <StatCard
        label='Ngoại lệ GPS'
        value={data?.gpsExceptionCount ?? '—'}
        valueClassName='text-amber-600 dark:text-amber-400'
      />
    </div>
  );
}
