import { STATUS_TONE, StatusBadge, type StatusTone } from '@/components/status-badge';
import type { VisitReviewRating } from '@/constants';

const REVIEW_RATING_CONFIG: Record<VisitReviewRating, { label: string; tone: StatusTone }> = {
  good: { label: 'Tốt', tone: STATUS_TONE.SUCCESS },
  ok: { label: 'Đạt', tone: STATUS_TONE.INFO },
  needs_work: { label: 'Cần cải thiện', tone: STATUS_TONE.DANGER }
};

export function ReviewRatingBadge({ rating }: { rating?: VisitReviewRating | null }) {
  const config = rating ? REVIEW_RATING_CONFIG[rating] : undefined;
  if (!config) return <span className='text-muted-foreground text-sm'>—</span>;
  return <StatusBadge tone={config.tone}>{config.label}</StatusBadge>;
}
