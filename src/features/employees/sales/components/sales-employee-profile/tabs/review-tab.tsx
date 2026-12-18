import { useQuery } from '@tanstack/react-query';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { ReviewRatingBadge } from '@/components/review-rating-badge';
import { Button } from '@/components/ui/button';
import { createColumn } from '@/components/ui/table/column-helpers';
import { DataTable } from '@/components/ui/table/data-table';
import { formatDate } from '@/shared/utils';
import { visitReviewsQueryOptions } from '../../../api/queries';
import type { SalesEmployee, VisitReview } from '../../../api/types';
import { ReviewMetrics } from '../review-metrics';
import { ReviewToolbar } from '../review-toolbar';
import { useReviewUrlState } from '../../../hooks/use-review-url-state';

const EMPTY_ITEMS: VisitReview[] = [];

interface ReviewTabProps {
  employee: SalesEmployee;
}

const reviewColumns = [
  createColumn<VisitReview>('date', 'Ngày', (visit) => formatDate(visit.date), {
    cellClassName: 'whitespace-nowrap'
  }),
  createColumn<VisitReview>('route', 'Tuyến', (visit) => visit.route.name),
  createColumn<VisitReview>('customer', 'Khách', (visit) => visit.customer.name, {
    cellClassName: 'text-primary font-medium'
  }),
  createColumn<VisitReview>('rating', 'Mức', (visit) => (
    <ReviewRatingBadge rating={visit.review.rating} />
  )),
  createColumn<VisitReview>('labels', 'Nhãn', (visit) => (
    <div className='flex flex-wrap gap-1'>
      {visit.review.labels.map((label) => (
        <span
          key={label.code}
          className='rounded-full border border-border bg-card px-2 py-0.5 whitespace-nowrap text-foreground'
        >
          {label.name}
        </span>
      ))}
    </div>
  )),
  createColumn<VisitReview>('note', 'Nhận xét', (visit) => visit.review.note || '—', {
    cellClassName: 'max-w-72 whitespace-normal'
  }),
  createColumn<VisitReview>(
    'reviewedBy',
    'Người đánh giá',
    (visit) => visit.review.reviewedBy.fullName,
    {
      cellClassName: 'whitespace-nowrap'
    }
  )
];

export function ReviewTab({ employee }: ReviewTabProps) {
  const { filter, pagination, setFilter, setPagination } = useReviewUrlState();

  const { data, isPending, isError, refetch } = useQuery(
    visitReviewsQueryOptions({
      saleUserId: employee.id,
      rating: filter.rating === 'all' ? undefined : filter.rating,
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize
    })
  );

  const reviews = data?.items ?? EMPTY_ITEMS;
  const total = data?.meta.total ?? 0;

  const table = useReactTable({
    data: reviews,
    columns: reviewColumns,
    getRowId: (visit) => String(visit.id),
    pageCount: Math.max(1, Math.ceil(total / pagination.pageSize)),
    state: { pagination },
    onPaginationChange: setPagination,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <div className='flex flex-col gap-4'>
      {/* TODO: thêm bộ lọc kỳ (tháng/quý/năm) khi API đánh giá có tham số lọc theo kỳ */}
      <ReviewToolbar filter={filter} onFilterChange={setFilter} />

      <ReviewMetrics saleUserId={employee.id} />

      <div>
        {isError ? (
          <div className='flex min-h-24 flex-col items-center justify-center gap-2 text-sm'>
            <p className='text-muted-foreground'>Không tải được danh sách đánh giá.</p>
            <Button variant='outline' size='sm' onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : !isPending && total === 0 ? (
          <p className='text-muted-foreground text-sm'>Chưa có đánh giá.</p>
        ) : (
          <DataTable table={table} totalRows={total} fitContent isLoading={isPending} />
        )}
      </div>
    </div>
  );
}
