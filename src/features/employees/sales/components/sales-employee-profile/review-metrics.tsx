import { useQuery } from '@tanstack/react-query';
import { VISIT_REVIEW_RATING, type VisitReviewRating } from '@/constants';
import { DetailStat } from '@/components/detail/detail-panel';
import { cn } from '@/lib/utils';
import { visitReviewSummaryQueryOptions } from '../../api/queries';

function MetricCard({
  label,
  value,
  caption,
  valueClassName
}: {
  label: string;
  value: string;
  caption: string;
  valueClassName?: string;
}) {
  return (
    <DetailStat label={label}>
      <span className={cn('text-2xl font-semibold tabular-nums', valueClassName)}>{value}</span>
      <span className='text-muted-foreground text-xs'>{caption}</span>
    </DetailStat>
  );
}

const EMPTY_VALUE = '—';

// Thẻ thống kê đánh giá: đã đánh giá | tốt | đạt | cần cải thiện
// Đang tải hoặc lỗi thì hiển thị "—"
// TODO: API summary chỉ nhận saleUserId nên số liệu chưa đổi theo bộ lọc của toolbar.
export function ReviewMetrics({ saleUserId }: { saleUserId: number }) {
  const { data: summary } = useQuery(visitReviewSummaryQueryOptions({ saleUserId }));

  const getRating = (rating: VisitReviewRating) =>
    summary?.ratings.find((item) => item.rating === rating);
  const getRatingValue = (rating: VisitReviewRating) => {
    const item = getRating(rating);
    return item ? String(item.count) : EMPTY_VALUE;
  };
  const getRatingCaption = (rating: VisitReviewRating) => {
    const item = getRating(rating);
    return item ? `${item.rate}%` : EMPTY_VALUE;
  };

  return (
    <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
      <MetricCard
        label='Đã đánh giá'
        value={summary ? `${summary.reviewedCount}/${summary.visitCount}` : EMPTY_VALUE}
        caption={summary ? `${summary.reviewedRate}% lượt ghé` : EMPTY_VALUE}
      />
      <MetricCard
        label='Tốt'
        value={getRatingValue(VISIT_REVIEW_RATING.GOOD)}
        caption={getRatingCaption(VISIT_REVIEW_RATING.GOOD)}
        valueClassName='text-emerald-600 dark:text-emerald-400'
      />
      <MetricCard
        label='Đạt'
        value={getRatingValue(VISIT_REVIEW_RATING.OK)}
        caption={getRatingCaption(VISIT_REVIEW_RATING.OK)}
        valueClassName='text-primary'
      />
      <MetricCard
        label='Cần cải thiện'
        value={getRatingValue(VISIT_REVIEW_RATING.NEEDS_WORK)}
        caption={getRatingCaption(VISIT_REVIEW_RATING.NEEDS_WORK)}
        valueClassName='text-destructive'
      />
    </div>
  );
}
