import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Icons } from '@/components/icons';
import { DELEGATION_STATUS, RETURN_STATUS } from '@/constants';
import { KPI_ACHIEVEMENT, PERIOD_TYPE } from '@/features/employees/shared/constants';
import { formatDate, formatDayMonth, formatShortDateTime } from '@/shared/utils';
import type { Dashboard, DashboardAttention, DashboardPeriodInfo } from '../api/types';
import { FIRST_PAGE, formatCount } from '../utils';
import { DashboardCard, PartContent } from './dashboard-card';

interface AttentionItem {
  key: string;
  label: string;
  count: number | null;
  detail?: ReactNode;
  link: ReactNode;
}

const linkClass =
  'text-primary inline-flex shrink-0 items-center gap-0.5 text-sm font-medium hover:underline';

function ViewAll() {
  return (
    <>
      Xem
      <Icons.chevronRight className='size-4' aria-hidden='true' />
    </>
  );
}

const joinNames = (names: (string | null)[]) => names.filter(Boolean).join(', ');

function itemsOf(attention: DashboardAttention, period: DashboardPeriodInfo): AttentionItem[] {
  const routeSearch = { from: period.today, to: period.today };
  return [
    {
      key: 'pendingReturns',
      label: 'Trả hàng / bảo hành chờ xử lý',
      count: attention.pendingReturns.count,
      detail: attention.pendingReturns.samples[0] && (
        <>
          Cũ nhất: {attention.pendingReturns.samples[0].code}
          {attention.pendingReturns.samples[0].customerName &&
            ` · ${attention.pendingReturns.samples[0].customerName}`}{' '}
          · gửi {formatShortDateTime(attention.pendingReturns.samples[0].createdAt)}
        </>
      ),
      link: (
        <Link
          to='/return'
          search={{ ...FIRST_PAGE, status: RETURN_STATUS.PENDING }}
          className={linkClass}
        >
          <ViewAll />
        </Link>
      )
    },
    {
      key: 'skippedWithoutReason',
      label: 'Điểm không ghé chưa có lý do',
      count: attention.skippedWithoutReason.count,
      detail:
        attention.skippedWithoutReason.samples.length > 0 &&
        attention.skippedWithoutReason.samples
          .map((sample) => `${sample.sale.fullName ?? `#${sample.sale.id}`} (${sample.stops})`)
          .join(', '),
      link: (
        <Link to='/sale-routes' search={routeSearch} className={linkClass}>
          <ViewAll />
        </Link>
      )
    },
    {
      key: 'unreviewedVisits',
      label: 'Lượt ghé chưa đánh giá trong kỳ',
      count: attention.unreviewedVisits.count,
      link: (
        <Link to='/sale-routes' search={{ from: period.from, to: period.to }} className={linkClass}>
          <ViewAll />
        </Link>
      )
    },
    {
      key: 'salesWithoutTarget',
      label: `Sale chưa có mục tiêu tháng ${Number(attention.salesWithoutTarget.month.slice(5, 7))}`,
      count: attention.salesWithoutTarget.count,
      detail: joinNames(attention.salesWithoutTarget.samples.map((sample) => sample.fullName)),
      link: (
        <Link
          to='/employees/sales'
          search={{
            achievement: KPI_ACHIEVEMENT.NO_TARGET,
            periodType: PERIOD_TYPE.MONTH,
            period: attention.salesWithoutTarget.month.slice(0, 7)
          }}
          className={linkClass}
        >
          <ViewAll />
        </Link>
      )
    },
    {
      key: 'overdueTasks',
      label: 'Công việc quá hạn',
      count: attention.overdueTasks.count,
      detail: attention.overdueTasks.samples[0] && (
        <>
          {attention.overdueTasks.samples[0].title} ·{' '}
          {attention.overdueTasks.samples[0].assignee.fullName ?? '—'} · hạn{' '}
          {formatDate(attention.overdueTasks.samples[0].dueAt)}
        </>
      ),
      link: (
        <Link to='/mission/by-person' search={{ page: 1, perPage: 10 }} className={linkClass}>
          <ViewAll />
        </Link>
      )
    },
    {
      key: 'activeDelegations',
      label: 'Sale đang vắng, có người đi thay',
      count: attention.activeDelegations.count,
      detail:
        attention.activeDelegations.samples.length > 0 &&
        attention.activeDelegations.samples
          .map(
            (sample) =>
              `${sample.absentUser.fullName ?? '—'} → ${sample.substituteUser.fullName ?? '—'} (tới ${formatDayMonth(sample.toDate)})`
          )
          .join(', '),
      link: (
        <Link
          to='/employees/substitute'
          search={{
            delegationStatus: DELEGATION_STATUS.ACTIVE
          }}
          className={linkClass}
        >
          <ViewAll />
        </Link>
      )
    },
    {
      key: 'waitingDeliveries',
      label: 'Đơn hoàn thành chưa ai nhận giao',
      count: attention.waitingDeliveries.count,
      detail: attention.waitingDeliveries.count === null && 'Không lấy được số từ POS',
      link: (
        <Link to='/delivery' search={FIRST_PAGE} className={linkClass}>
          <ViewAll />
        </Link>
      )
    }
  ];
}

// "Cần xử lý": số tính tại lúc mở trang (riêng lượt chưa đánh giá theo kỳ); dòng bằng 0 thì ẩn
export function AttentionList({
  dashboard,
  isLoading,
  onRetry
}: {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
  onRetry: () => void;
}) {
  return (
    <DashboardCard title='Cần xử lý' description='Tính tại thời điểm mở trang'>
      <PartContent part={dashboard?.attention} isLoading={isLoading} onRetry={onRetry}>
        {(attention) => {
          const items = dashboard
            ? itemsOf(attention, dashboard.period).filter((item) => item.count !== 0)
            : [];
          if (items.length === 0) {
            return (
              <div className='text-muted-foreground flex flex-col items-center gap-2 py-8 text-sm'>
                <Icons.circleCheck className='size-6 text-emerald-500' aria-hidden='true' />
                Không có việc gì cần xử lý
              </div>
            );
          }
          return (
            <ul className='divide-y'>
              {items.map((item) => (
                <li key={item.key} className='flex items-center gap-3 py-2.5 first:pt-0 last:pb-0'>
                  <span className='bg-muted min-w-10 rounded-md px-2 py-1 text-center text-sm font-semibold tabular-nums'>
                    {formatCount(item.count)}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <p className='text-sm font-medium'>{item.label}</p>
                    {item.detail && (
                      <p className='text-muted-foreground truncate text-xs'>{item.detail}</p>
                    )}
                  </div>
                  {item.link}
                </li>
              ))}
            </ul>
          );
        }}
      </PartContent>
    </DashboardCard>
  );
}
