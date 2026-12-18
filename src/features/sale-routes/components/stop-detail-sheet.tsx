import { Fragment, useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  DIALOG_FIXED_LAYOUT,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFixedFooter,
  DialogFixedHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table';
import { Icons } from '@/components/icons';
import { GPS_STATUS, STOP_STATUS, type GpsStatus } from '@/constants';
import { getApiErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { VISIT_REVIEW_RATING, type SaleRouteStop, type VisitReviewRating } from '../api/types';
import { visitReviewLabelsQueryOptions } from '../api/queries';
import { applyVisitLocationMutation, reviewVisitMutation } from '../api/mutations';
import { FIRST_PAGE } from '@/features/overview/utils';
import { formatRouteDate } from '../utils';
import { ImageSliderModal } from '@/components/ui/image-slider-modal';
import { UpdateCustomerLocationDialog } from './update-customer-location-dialog';
import { VisitStatusBadge } from './visit-status-badge';
import { formatDateTime, formatTime, formatVnd } from '@/shared/utils';

// `className`: màu khi hover; `activeClassName`: màu khi được chọn
const GPS_STATUS_LABEL: Record<GpsStatus, string> = {
  [GPS_STATUS.INSIDE]: 'Đúng vị trí',
  [GPS_STATUS.OUTSIDE]: 'Ngoại lệ GPS',
  [GPS_STATUS.WEAK]: 'GPS yếu',
  [GPS_STATUS.CUSTOMER_WITHOUT_LOCATION]: 'Khách chưa có toạ độ'
};

const EVALUATE_OPTIONS = [
  {
    value: VISIT_REVIEW_RATING.GOOD,
    label: 'Tốt',
    className: 'hover:bg-emerald-50 hover:text-emerald-700',
    activeClassName: 'border-emerald-700 bg-emerald-50 text-emerald-700'
  },
  {
    value: VISIT_REVIEW_RATING.OK,
    label: 'Đạt',
    className: 'hover:bg-blue-50 hover:text-primary',
    activeClassName: 'border-primary bg-blue-50 text-primary'
  },
  {
    value: VISIT_REVIEW_RATING.NEEDS_WORK,
    label: 'Cần cải thiện',
    className: 'hover:bg-amber-50 hover:text-amber-700',
    activeClassName: 'border-amber-700 bg-amber-50 text-amber-700'
  }
];

interface StopDetailSheetProps {
  stop: SaleRouteStop | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  saleName?: string | null;
  routeDate?: string;
  totalStops?: number;
}

export function StopDetailSheet({
  stop,
  open,
  onOpenChange,
  saleName,
  routeDate,
  totalStops
}: StopDetailSheetProps) {
  const queryClient = useQueryClient();
  const [evaluateStatus, setEvaluateStatus] = useState<VisitReviewRating | null>(null);

  const { data: reviewLabels = [] } = useQuery({
    ...visitReviewLabelsQueryOptions(),
    enabled: open
  });
  const [tags, setTags] = useState<string[]>([]);
  const [managerNote, setManagerNote] = useState('');

  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);

  const photos = stop?.visit?.photos ?? [];
  const review = stop?.visit?.review;
  const visitId = stop?.visit?.id;

  useEffect(() => {
    setEvaluateStatus(review?.rating ?? null);
    setTags(review?.labels.map((l) => l.code) ?? []);
    setManagerNote(review?.note ?? '');
    setViewerIndex(null);
    // Chỉ reset khi đổi điểm hoặc đánh giá được lưu mới, tránh mất nội dung đang nhập khi refetch ngầm
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stop?.id, review?.reviewedAt]);

  const { mutate: submitReview, isPending } = useMutation(reviewVisitMutation(queryClient));

  const { mutate: applyLocation, isPending: isApplyingLocation } = useMutation(
    applyVisitLocationMutation(queryClient)
  );

  const handleApplyLocation = () => {
    if (!visitId) return;
    applyLocation(visitId, {
      onSuccess: () => {
        toast.success('Đã cập nhật toạ độ khách hàng');
        setLocationDialogOpen(false);
        // Đóng sheet để lần mở sau lấy dữ liệu tuyến đã làm mới
        onOpenChange(false);
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, 'Không thể cập nhật toạ độ khách hàng'))
    });
  };

  const noteRequired =
    evaluateStatus === VISIT_REVIEW_RATING.NEEDS_WORK ||
    reviewLabels.some((l) => l.requiresNote && tags.includes(l.code));
  const noteMissing = noteRequired && !managerNote.trim();
  const canSubmit = Boolean(visitId) && Boolean(evaluateStatus) && !noteMissing && !isPending;

  const handleSubmit = () => {
    if (!visitId || !evaluateStatus) return;
    submitReview(
      { visitId, values: { rating: evaluateStatus, labelCodes: tags, note: managerNote.trim() } },
      {
        onSuccess: () => {
          toast.success('Đã lưu đánh giá');
          onOpenChange(false);
        },
        onError: () => toast.error('Không thể lưu đánh giá, vui lòng thử lại')
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-2xl')}>
        {stop && (
          <>
            <DialogFixedHeader>
              <DialogTitle className='text-base font-bold'>{stop.customer?.fullName}</DialogTitle>
              <DialogDescription className='text-sm'>
                {[
                  `Lượt ghé #${stop.position}`,
                  saleName ?? undefined,
                  routeDate ? formatRouteDate(routeDate) : undefined
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </DialogDescription>
            </DialogFixedHeader>
            <DialogBody>
              <div className='flex flex-wrap items-center gap-2'>
                <VisitStatusBadge status={stop.status} />
                <Badge variant='outline' className='text-sm font-medium'>
                  {stop.addedDuringDay
                    ? 'Điểm phát sinh'
                    : `Điểm ${stop.position}${totalStops ? `/${totalStops}` : ''}`}
                </Badge>
                {stop.visit?.result && (
                  <Badge variant='outline' className='text-sm font-medium'>
                    {stop.visit.result.name}
                  </Badge>
                )}
              </div>

              <div className='space-y-5 py-4'>
                <div className='overflow-hidden rounded-lg [&_[data-slot=table-container]]:overflow-visible [&_td]:py-1 [&_th]:h-8 [&_th]:py-1'>
                  <Table>
                    <TableBody>
                      <TableRow className='border-b-0'>
                        <TableHead className='pl-0 text-sm font-normal text-muted-foreground'>
                          Check-in
                        </TableHead>
                        <TableCell className='pr-0 text-right text-sm text-foreground'>
                          {stop.visit
                            ? [
                                formatTime(stop.visit.checkInAt),
                                GPS_STATUS_LABEL[stop.visit.gpsStatus],
                                stop.visit.gpsStatus === GPS_STATUS.INSIDE ||
                                stop.visit.gpsStatus === GPS_STATUS.OUTSIDE
                                  ? `cách ${Math.round(stop.visit.distanceM)}m`
                                  : undefined,
                                stop.visit.checkIn?.accuracyM != null
                                  ? `GPS ±${Math.round(stop.visit.checkIn.accuracyM)}m`
                                  : undefined
                              ]
                                .filter(Boolean)
                                .join(' · ')
                            : formatTime(undefined)}
                        </TableCell>
                      </TableRow>
                      <TableRow className='border-b-0'>
                        <TableHead className='pl-0 text-sm font-normal text-muted-foreground'>
                          Check-out
                        </TableHead>
                        <TableCell className='pr-0 text-right text-sm text-foreground'>
                          {stop.visit?.checkOutAt
                            ? [
                                formatTime(stop.visit.checkOutAt),
                                `cách ${Math.round(stop.visit.distanceM)}m`,
                                stop.visit.checkOut?.accuracyM != null
                                  ? `GPS ±${Math.round(stop.visit.checkOut.accuracyM)}m`
                                  : undefined
                              ]
                                .filter(Boolean)
                                .join(' · ')
                            : formatTime(undefined)}
                        </TableCell>
                      </TableRow>
                      {stop.visit?.exception && (
                        <TableRow className='border-b-0'>
                          <TableHead className='pl-0 text-sm font-normal text-muted-foreground'>
                            Ngoại lệ
                          </TableHead>
                          <TableCell className='pr-0 text-right text-sm whitespace-normal text-foreground'>
                            {stop.visit.exception.name}
                            {stop.visit.exception.note && (
                              <div className='text-sm text-muted-foreground'>
                                {stop.visit.exception.note}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      )}
                      <TableRow className='border-b-0'>
                        <TableHead className='pl-0 text-sm font-normal text-muted-foreground'>
                          Đơn hàng
                        </TableHead>
                        <TableCell className='pr-0 text-right text-sm whitespace-normal text-foreground'>
                          {stop.orders?.length
                            ? stop.orders.map((order, index) => (
                                <Fragment key={order.posInvoiceId}>
                                  {index > 0 && ', '}
                                  {/* Mở trang giao hàng, lọc theo mã đơn và mở sẵn chi tiết đơn */}
                                  <Link
                                    to='/delivery'
                                    search={{
                                      ...FIRST_PAGE,
                                      search: order.code,
                                      expanded: order.posInvoiceId
                                    }}
                                    className='text-primary font-medium hover:underline'
                                  >
                                    {order.code}
                                  </Link>
                                </Fragment>
                              ))
                            : '—'}
                        </TableCell>
                      </TableRow>
                      <TableRow className='border-b-0'>
                        <TableHead className='pl-0 text-sm font-normal text-muted-foreground'>
                          Kết quả
                        </TableHead>
                        <TableCell className='pr-0 text-right text-sm whitespace-normal text-foreground'>
                          {stop.visit?.result?.name || '—'}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                {stop.status === STOP_STATUS.GPS_EXCEPTION && (
                  <div className='rounded-lg border border-amber-300 bg-amber-50 p-4'>
                    <div className='text-sm font-bold text-amber-800'>Toạ độ khách hàng</div>
                    <dl className='mt-3 space-y-2.5 text-sm'>
                      <div className='flex items-start justify-between gap-4'>
                        <dt className='text-muted-foreground'>Toạ độ hiện tại</dt>
                        <dd className='text-right font-semibold text-foreground'>
                          {stop.customer?.location
                            ? `${stop.customer.location.latitude}, ${stop.customer.location.longitude}`
                            : '—'}
                        </dd>
                      </div>
                      <div className='flex items-start justify-between gap-4'>
                        <dt className='text-muted-foreground'>Vị trí check-in lượt này</dt>
                        <dd className='text-right font-semibold text-foreground'>
                          {stop.visit?.checkIn
                            ? [
                                `${stop.visit.checkIn.latitude}, ${stop.visit.checkIn.longitude}`,
                                `lệch ${Math.round(stop.visit.distanceM)}m`,
                                stop.visit.checkIn.accuracyM != null
                                  ? `GPS ±${Math.round(stop.visit.checkIn.accuracyM)}m`
                                  : undefined
                              ]
                                .filter(Boolean)
                                .join(' · ')
                            : '—'}
                        </dd>
                      </div>
                    </dl>
                    <div className='mt-4 flex items-center justify-between gap-4'>
                      <p className='max-w-[40%] text-sm text-muted-foreground'>
                        Áp dụng từ lần check-in sau; lượt cũ giữ khoảng lệch cũ.
                      </p>
                      <Button
                        variant='outline'
                        onClick={() => setLocationDialogOpen(true)}
                        className='rounded-md border-primary bg-card text-primary hover:bg-blue-50 hover:text-primary'
                      >
                        <Icons.mapPin className='size-4' />
                        Cập nhật toạ độ theo vị trí này
                      </Button>
                    </div>
                  </div>
                )}
                <div>
                  <Label>Ảnh mặt tiền{photos.length ? ` (${photos.length})` : ''}</Label>
                  {photos.length ? (
                    <div className='grid grid-cols-2 gap-3'>
                      {photos.map((photo, index) => (
                        <button
                          key={photo.mediaId}
                          type='button'
                          title='Xem ảnh'
                          onClick={() => setViewerIndex(index)}
                          className='bg-muted relative aspect-[3/2] cursor-zoom-in overflow-hidden rounded-xl border transition-opacity hover:opacity-90'
                        >
                          <img
                            src={photo.url}
                            alt={`Ảnh ${index + 1}`}
                            loading='lazy'
                            className='size-full object-cover'
                          />
                          {photo.capturedAt && (
                            <span className='absolute bottom-2 left-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-medium text-white tabular-nums'>
                              {formatTime(photo.capturedAt)}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className='text-sm text-muted-foreground'>—</p>
                  )}
                </div>

                <div>
                  <Label>Ghi chú lượt ghé</Label>
                  <p className='rounded-[10px] border bg-muted/40 px-3 py-2 text-sm whitespace-pre-line text-foreground'>
                    {stop.visit?.note || '—'}
                  </p>
                </div>
              </div>
              <div className='pb-4'>
                <Label>Đánh giá của quản lý</Label>
                {!visitId && (
                  <p className='mb-2 text-sm text-muted-foreground'>
                    Điểm này chưa có lượt ghé nên chưa thể đánh giá.
                  </p>
                )}
                {review && (
                  <p className='mb-2 text-sm text-muted-foreground'>
                    Đã đánh giá bởi {review.reviewedBy.fullName} lúc{' '}
                    {formatDateTime(review.reviewedAt)}
                  </p>
                )}
                <div className='flex gap-2'>
                  {EVALUATE_OPTIONS.map(({ value, label, className, activeClassName }) => (
                    <Button
                      key={value}
                      type='button'
                      variant='outline'
                      aria-pressed={evaluateStatus === value}
                      disabled={!visitId || isPending}
                      onClick={() => setEvaluateStatus(evaluateStatus === value ? null : value)}
                      className={cn(
                        'flex-1',
                        className,
                        evaluateStatus === value && activeClassName
                      )}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <div className='mt-3 flex flex-wrap gap-2'>
                  {reviewLabels.map(({ code, name }) => {
                    const selected = tags.includes(code);
                    return (
                      <button
                        key={code}
                        type='button'
                        aria-pressed={selected}
                        disabled={!visitId || isPending}
                        onClick={() =>
                          setTags((prev) =>
                            prev.includes(code) ? prev.filter((t) => t !== code) : [...prev, code]
                          )
                        }
                        className={cn(
                          'rounded-full border px-3 py-1 text-sm font-medium transition-colors hover:bg-indigo-50 hover:text-primary',
                          selected
                            ? 'border-primary bg-indigo-50 text-primary'
                            : 'border-border text-muted-foreground'
                        )}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className='pb-4'>
                <Label>Nhận xét của quản lý{noteRequired ? ' *' : ''}</Label>
                <Textarea
                  value={managerNote}
                  onChange={(e) => setManagerNote(e.target.value)}
                  placeholder='Nhập nhận xét...'
                  rows={3}
                  className='resize-none'
                  disabled={!visitId || isPending}
                  aria-invalid={noteMissing}
                />
                {noteMissing && (
                  <p className='mt-1 text-sm text-destructive'>
                    Vui lòng nhập nhận xét cho mức đánh giá/nhãn đã chọn
                  </p>
                )}
              </div>
            </DialogBody>
            <DialogFixedFooter>
              {stop.visit?.checkIn?.mapUrl ? (
                <Button variant='outline' asChild>
                  <a href={stop.visit.checkIn.mapUrl} target='_blank' rel='noopener noreferrer'>
                    <Icons.mapPin className='size-4' />
                    Mở Google Maps
                  </a>
                </Button>
              ) : (
                <Button variant='outline' disabled title='Điểm này chưa có vị trí check-in'>
                  <Icons.mapPin className='size-4' />
                  Mở Google Maps
                </Button>
              )}
              <Button onClick={handleSubmit} disabled={!canSubmit}>
                {isPending ? 'Đang lưu...' : 'Lưu đánh giá'}
              </Button>
            </DialogFixedFooter>
          </>
        )}
        <UpdateCustomerLocationDialog
          open={locationDialogOpen}
          onOpenChange={setLocationDialogOpen}
          customer={stop?.customer}
          visit={stop?.visit}
          onConfirm={handleApplyLocation}
          isPending={isApplyingLocation}
        />
        <ImageSliderModal
          images={photos.map((p) => ({ id: String(p.mediaId), url: p.url }))}
          initialIndex={viewerIndex ?? 0}
          open={viewerIndex !== null}
          onOpenChange={(o) => {
            if (!o) setViewerIndex(null);
          }}
          title={stop?.customer?.fullName ?? 'Ảnh check-in'}
        />
      </DialogContent>
    </Dialog>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className={cn('mb-1.5 text-sm font-semibold text-muted-foreground')}>{children}</p>;
}
