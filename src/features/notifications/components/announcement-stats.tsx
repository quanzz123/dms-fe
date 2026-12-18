import { useQuery } from '@tanstack/react-query';
import { StatCard } from '@/components/stat-card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatShortDateTime } from '@/shared/utils';
import { announcementSummaryQueryOptions } from '../api/queries';
import { formatCount, formatRate } from '../utils';

// Hàng số liệu đầu tab Thông báo nội bộ (GET admin/announcements/summary)
export function AnnouncementStats() {
  const { data, isPending, isError } = useQuery(announcementSummaryQueryOptions());

  if (isError) return null;
  if (isPending) {
    return (
      <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
        {Array.from({ length: 4 }, (_, i) => (
          <StatCard
            key={i}
            label=' '
            value={<Skeleton className='h-8 w-20' />}
            caption={<Skeleton className='h-3 w-32' />}
          />
        ))}
      </div>
    );
  }

  return (
    <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
      <StatCard
        label='Đã gửi 30 ngày'
        value={formatCount(data.sentLast30Days)}
        caption={
          data.readRateLast30Days === null
            ? 'Chưa có người nhận'
            : `${formatRate(data.readRateLast30Days)} người nhận đã đọc`
        }
      />
      <StatCard
        label='Đang hẹn giờ'
        value={formatCount(data.scheduled)}
        caption={
          data.nextScheduledAt
            ? `Lần tới: ${formatShortDateTime(data.nextScheduledAt, ' · ')}`
            : 'Không có lịch gửi'
        }
      />
      <StatCard
        label='Bản nháp'
        value={formatCount(data.draft)}
        caption={`${formatCount(data.sent)} thông báo đã gửi từ trước tới nay`}
      />
      <StatCard
        label='Nhân viên đang hoạt động'
        value={formatCount(data.audienceSizes.all)}
        caption={`${formatCount(data.audienceSizes.sale)} kinh doanh · ${formatCount(data.audienceSizes.driver)} giao hàng`}
      />
    </div>
  );
}
