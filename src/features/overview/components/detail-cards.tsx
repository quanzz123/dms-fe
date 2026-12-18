import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Icons } from '@/components/icons';
import { RETURN_KIND, RETURN_STATUS } from '@/constants';
import type { Dashboard, DashboardReturnStatusCounts } from '../api/types';
import { FIRST_PAGE, formatCount, formatMoneyShort, formatPercent } from '../utils';
import { DashboardCard, PartContent } from './dashboard-card';

interface DetailCardProps {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
  onRetry: () => void;
}

// Một ô số nhỏ: nhãn ở trên, số ở dưới
function Metric({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className='bg-muted/50 flex min-w-0 flex-col gap-0.5 rounded-md px-3 py-2'>
      <span className='text-muted-foreground truncate text-xs'>{label}</span>
      <span className='text-lg font-semibold tabular-nums'>{value}</span>
      {hint && <span className='text-muted-foreground truncate text-xs'>{hint}</span>}
    </div>
  );
}

// Danh sách xếp hạng có thanh ngang tỉ lệ với số lớn nhất
function RankList({
  title,
  rows,
  empty
}: {
  title: string;
  rows: { key: string; label: string; value: number; suffix?: string }[];
  empty: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className='flex flex-col gap-2'>
      <h3 className='text-sm font-medium'>{title}</h3>
      {rows.length === 0 ? (
        <p className='text-muted-foreground text-sm'>{empty}</p>
      ) : (
        <ul className='flex flex-col gap-2'>
          {rows.map((row) => (
            <li key={row.key} className='flex flex-col gap-1'>
              <div className='flex justify-between gap-2 text-sm'>
                <span className='min-w-0 truncate'>{row.label}</span>
                <span className='shrink-0 tabular-nums'>
                  {formatCount(row.value)}
                  {row.suffix && <span className='text-muted-foreground'>{row.suffix}</span>}
                </span>
              </div>
              <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                <div
                  className='bg-chart-2 h-full rounded-full'
                  style={{ width: `${(row.value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const viewLinkClass = 'text-primary inline-flex items-center gap-0.5 font-medium hover:underline';

export function DeliveryCard({ dashboard, isLoading, onRetry }: DetailCardProps) {
  return (
    <DashboardCard
      title='Giao hàng'
      description='Theo lần giao trong kỳ'
      action={
        <Link to='/delivery' search={FIRST_PAGE} className={viewLinkClass}>
          Xem
          <Icons.chevronRight className='size-4' aria-hidden='true' />
        </Link>
      }
    >
      <PartContent part={dashboard?.deliveries} isLoading={isLoading} onRetry={onRetry}>
        {(deliveries) => (
          <div className='flex flex-col gap-4'>
            <div className='grid grid-cols-2 gap-2'>
              <Metric
                label='Tỉ lệ thành công'
                value={formatPercent(
                  deliveries.successRate === null ? null : deliveries.successRate * 100
                )}
                hint={`${formatCount(deliveries.deliveredCount)} giao · ${formatCount(deliveries.failedAttemptCount)} thất bại`}
              />
              <Metric
                label='Admin xác nhận đã giao'
                value={formatCount(deliveries.deliveredByAdminCount)}
                hint='Khách đến lấy'
              />
              <Metric
                label='Chờ nhận giao'
                value={formatCount(deliveries.waitingCount)}
                hint={deliveries.waitingCount === null ? 'POS lỗi' : 'Hiện tại'}
              />
              <Metric
                label='Đang giao'
                value={formatCount(deliveries.deliveringNow)}
                hint={`${formatCount(deliveries.failedNow)} đang thất bại`}
              />
            </div>
            <RankList
              title='Lý do thất bại'
              empty='Không có lần giao thất bại'
              rows={deliveries.failureReasons.map((reason, index) => ({
                key: reason.code ?? `other-${index}`,
                label: reason.name ?? reason.code ?? 'Khác',
                value: reason.count
              }))}
            />
            <RankList
              title='Tài xế giao nhiều nhất'
              empty='Chưa có lần giao nào'
              rows={deliveries.topDrivers.map((driver) => ({
                key: String(driver.driver.id),
                label: driver.driver.fullName ?? `#${driver.driver.id}`,
                value: driver.deliveredCount,
                suffix:
                  driver.failedAttemptCount > 0
                    ? ` · ${formatCount(driver.failedAttemptCount)} lỗi`
                    : undefined
              }))}
            />
          </div>
        )}
      </PartContent>
    </DashboardCard>
  );
}

export function VisitQualityCard({ dashboard, isLoading, onRetry }: DetailCardProps) {
  return (
    <DashboardCard title='Chất lượng ghé thăm' description='Lượt ghé và đánh giá trong kỳ'>
      <PartContent part={dashboard?.visitQuality} isLoading={isLoading} onRetry={onRetry}>
        {(quality) => {
          const rated = quality.ratings.good + quality.ratings.ok + quality.ratings.needsWork;
          const ratingRows = [
            {
              key: 'good',
              label: 'Tốt',
              value: quality.ratings.good,
              className: 'bg-emerald-500'
            },
            {
              key: 'ok',
              label: 'Đạt',
              value: quality.ratings.ok,
              className: 'bg-sky-500'
            },
            {
              key: 'needsWork',
              label: 'Cần cải thiện',
              value: quality.ratings.needsWork,
              className: 'bg-amber-500'
            }
          ];
          return (
            <div className='flex flex-col gap-4'>
              <div className='grid grid-cols-2 gap-2'>
                <Metric
                  label='Lượt ghé'
                  value={formatCount(quality.visitCount)}
                  hint={`${formatCount(quality.reviewedCount)} đã đánh giá`}
                />
                <Metric
                  label='Ngoại lệ GPS'
                  value={formatPercent(quality.gpsExceptionRate)}
                  hint='Trên số lượt ghé'
                />
              </div>
              <div className='flex flex-col gap-2'>
                <h3 className='text-sm font-medium'>Đánh giá</h3>
                {rated === 0 ? (
                  <p className='text-muted-foreground text-sm'>Chưa có đánh giá</p>
                ) : (
                  <>
                    <div className='flex h-2.5 w-full overflow-hidden rounded-full'>
                      {ratingRows.map((row) =>
                        row.value ? (
                          <div
                            key={row.key}
                            className={row.className}
                            style={{ width: `${(row.value / rated) * 100}%` }}
                          />
                        ) : null
                      )}
                    </div>
                    <div className='text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs'>
                      {ratingRows.map((row) => (
                        <span key={row.key} className='inline-flex items-center gap-1.5'>
                          <span
                            className={`size-2.5 rounded-[2px] ${row.className}`}
                            aria-hidden='true'
                          />
                          {row.label}: {formatCount(row.value)}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <RankList
                title='Nhãn đánh giá nhiều nhất'
                empty='Chưa có nhãn nào'
                rows={quality.topLabels.map((label) => ({
                  key: label.code,
                  label: label.name ?? label.code,
                  value: label.count
                }))}
              />
              <RankList
                title='Sale bỏ nhiều điểm'
                empty='Không có điểm bị bỏ'
                rows={quality.topSkippingSales.map((row) => ({
                  key: String(row.sale.id),
                  label: row.sale.fullName ?? `#${row.sale.id}`,
                  value: row.skippedCount,
                  suffix: ' điểm'
                }))}
              />
            </div>
          );
        }}
      </PartContent>
    </DashboardCard>
  );
}

const RETURN_STATUS_ROWS: {
  key: keyof Omit<DashboardReturnStatusCounts, 'total'>;
  label: string;
  className: string;
}[] = [
  { key: RETURN_STATUS.PENDING, label: 'Chờ xử lý', className: 'bg-amber-500' },
  {
    key: RETURN_STATUS.PROCESSED,
    label: 'Đã xử lý',
    className: 'bg-emerald-500'
  },
  { key: RETURN_STATUS.REJECTED, label: 'Từ chối', className: 'bg-red-500' }
];

function ReturnKindRow({
  label,
  counts,
  type
}: {
  label: string;
  counts: DashboardReturnStatusCounts;
  type: (typeof RETURN_KIND)[keyof typeof RETURN_KIND];
}) {
  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex justify-between text-sm'>
        <Link to='/return' search={{ ...FIRST_PAGE, type }} className='font-medium hover:underline'>
          {label}
        </Link>
        <span className='tabular-nums'>{formatCount(counts.total)}</span>
      </div>
      <div className='bg-muted flex h-2.5 w-full overflow-hidden rounded-full'>
        {counts.total > 0 &&
          RETURN_STATUS_ROWS.map((row) =>
            counts[row.key] ? (
              <div
                key={row.key}
                className={row.className}
                style={{ width: `${(counts[row.key] / counts.total) * 100}%` }}
              />
            ) : null
          )}
      </div>
      <div className='text-muted-foreground flex flex-wrap gap-x-3 text-xs'>
        {RETURN_STATUS_ROWS.map((row) => (
          <span key={row.key} className='inline-flex items-center gap-1'>
            <span className={`size-2 rounded-[2px] ${row.className}`} aria-hidden='true' />
            {row.label} {formatCount(counts[row.key])}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ReturnsCard({ dashboard, isLoading, onRetry }: DetailCardProps) {
  const revenue = dashboard?.revenue.data;
  return (
    <DashboardCard
      title='Trả hàng / bảo hành'
      description='Yêu cầu Sale gửi trong kỳ'
      action={
        <Link to='/return' search={FIRST_PAGE} className={viewLinkClass}>
          Xem
          <Icons.chevronRight className='size-4' aria-hidden='true' />
        </Link>
      }
    >
      <PartContent part={dashboard?.returns} isLoading={isLoading} onRetry={onRetry}>
        {(returns) => (
          <div className='flex flex-col gap-4'>
            <div className='grid grid-cols-2 gap-2'>
              <Metric
                label='Số yêu cầu'
                value={formatCount(returns.total)}
                hint={`Kỳ trước: ${formatCount(returns.previousTotal)}`}
              />
              <Metric
                label='Giá trị trả (POS)'
                value={revenue ? formatMoneyShort(revenue.returnsValue) : '—'}
                hint={
                  revenue
                    ? `${formatCount(revenue.returnOrderCount)} đơn trả`
                    : 'Không lấy được số từ POS'
                }
              />
            </div>
            <ReturnKindRow label='Trả hàng' counts={returns.return} type={RETURN_KIND.RETURN} />
            <ReturnKindRow label='Bảo hành' counts={returns.warranty} type={RETURN_KIND.WARRANTY} />
          </div>
        )}
      </PartContent>
    </DashboardCard>
  );
}
