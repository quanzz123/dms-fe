import { PERIOD_TYPE } from '@/features/employees/shared/constants';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { VISIT_REVIEW_RATING, type VisitReviewRating } from '@/constants';
import type { KpiPeriodType } from '../../api/types';
import {
  CONTROL_CLASS,
  getDefaultPeriodValue,
  parsePeriodValue
} from '@/features/employees/shared/components/ui/period-picker';

const ALL_VALUE = 'all';

const RATING_LABEL: Record<VisitReviewRating, string> = {
  [VISIT_REVIEW_RATING.GOOD]: 'Tốt',
  [VISIT_REVIEW_RATING.OK]: 'Đạt',
  [VISIT_REVIEW_RATING.NEEDS_WORK]: 'Cần cải thiện'
};

export interface ReviewFilter {
  periodType: KpiPeriodType;
  periodValue: string;
  rating: VisitReviewRating | 'all';
}

export const createDefaultReviewFilter = (): ReviewFilter => ({
  periodType: PERIOD_TYPE.MONTH,
  periodValue: getDefaultPeriodValue(PERIOD_TYPE.MONTH),
  rating: 'all'
});

// Kiểm tra thời điểm đi tuyến (ISO 8601) có nằm trong kỳ đang chọn hay không
export function isInPeriod(dateTime: string, periodType: KpiPeriodType, periodValue: string) {
  const { year, index } = parsePeriodValue(periodType, periodValue);
  const dateYear = Number(dateTime.slice(0, 4));
  const dateMonth = Number(dateTime.slice(5, 7));

  if (periodType === PERIOD_TYPE.MONTH) return dateYear === year && dateMonth === index;
  if (periodType === PERIOD_TYPE.QUARTER)
    return dateYear === year && Math.ceil(dateMonth / 3) === index;
  return dateYear === year;
}

interface ReviewToolbarProps {
  filter: ReviewFilter;
  onFilterChange: (filter: ReviewFilter) => void;
}

export function ReviewToolbar({ filter, onFilterChange }: ReviewToolbarProps) {
  const defaultFilter = createDefaultReviewFilter();
  const isFiltered = filter.rating !== defaultFilter.rating;

  return (
    <div
      role='toolbar'
      aria-label='Bộ lọc đánh giá'
      className='flex w-full flex-wrap items-center gap-3'
    >
      {/* Chưa hiện bộ lọc kỳ (tháng/quý/năm): API đánh giá chưa có tham số lọc theo kỳ */}
      <Select
        value={filter.rating}
        onValueChange={(value) =>
          onFilterChange({ ...filter, rating: value as VisitReviewRating | 'all' })
        }
      >
        <SelectTrigger className={cn(CONTROL_CLASS, 'bg-card w-48')} aria-label='Lọc theo xếp loại'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>Tất cả xếp loại</SelectItem>
          {Object.values(VISIT_REVIEW_RATING).map((rating) => (
            <SelectItem key={rating} value={rating}>
              {RATING_LABEL[rating]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isFiltered && (
        <Button
          type='button'
          variant='outline'
          aria-label='Xoá bộ lọc'
          className={cn(CONTROL_CLASS, 'border-dashed')}
          onClick={() => onFilterChange(defaultFilter)}
        >
          <Icons.close className='size-3.5' aria-hidden='true' />
          Xoá lọc
        </Button>
      )}
    </div>
  );
}
