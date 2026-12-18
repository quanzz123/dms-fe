import type { ColumnDef } from '@tanstack/react-table';
import { ReviewRatingBadge } from '@/components/review-rating-badge';
import { createColumn } from '@/components/ui/table/column-helpers';
import type { CustomerVisit } from '../../../../../api/types';
import { formatShortDateTime } from '@/shared/utils';

export const recentVisitColumns: ColumnDef<CustomerVisit>[] = [
  createColumn<CustomerVisit>('checkInAt', 'Thời gian', (visit) =>
    formatShortDateTime(visit.checkInAt, ' · ')
  ),
  createColumn<CustomerVisit>('sale', 'Sale', (visit) => visit.sale.fullName),
  createColumn<CustomerVisit>('route', 'Tuyến', (visit) => visit.route?.name ?? '—'),
  createColumn<CustomerVisit>('result', 'Kết quả', (visit) => visit.result?.name ?? '—'),
  createColumn<CustomerVisit>('review', 'Đánh giá', (visit) => (
    <ReviewRatingBadge rating={visit.review?.rating} />
  ))
];
