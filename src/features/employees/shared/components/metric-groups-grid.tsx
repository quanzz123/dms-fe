export interface MetricItem<TMetrics> {
  key: keyof TMetrics;
  label: string;
  format: (value: number) => string;
}

export interface MetricGroup<TMetrics> {
  title: string;
  items: MetricItem<TMetrics>[];
}

export const formatCount = (value: number) => value.toLocaleString('vi-VN');

interface MetricGroupsGridProps<TMetrics extends Record<keyof TMetrics, number>> {
  groups: MetricGroup<TMetrics>[];
  metrics?: TMetrics;
}

// Khối chỉ số 2 cột dùng chung cho panel mở rộng hàng của NV kinh doanh và NV giao hàng
export function MetricGroupsGrid<TMetrics extends Record<keyof TMetrics, number>>({
  groups,
  metrics
}: MetricGroupsGridProps<TMetrics>) {
  if (!metrics) {
    return <p className='text-sm text-muted-foreground'>Chưa có dữ liệu chỉ số chi tiết</p>;
  }

  return (
    <div className='grid gap-x-6 gap-y-4 md:grid-cols-2 md:gap-x-8'>
      {groups.map((group) => (
        <div key={group.title} className='flex flex-col'>
          {group.items.map(({ key, label, format }) => (
            <div
              key={String(key)}
              className='flex items-center justify-between gap-4 border-b border-gray-200 py-3 last:border-b-0'
            >
              <span className='text-sm text-muted-foreground'>{label}</span>
              <span className='text-sm font-semibold text-foreground'>{format(metrics[key])}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
