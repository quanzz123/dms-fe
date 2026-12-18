import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { StatCard } from '@/components/stat-card';
import { Skeleton } from '@/components/ui/skeleton';
import { DELIVERY_STATUS } from '@/constants';
import type { Dashboard, DashboardPartError } from '../api/types';
import { DASHBOARD_PERIOD } from '../constants';
import { FIRST_PAGE, formatCount, formatMoneyShort, formatPercent } from '../utils';
import { Delta } from './dashboard-card';

interface KpiCardsProps {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
}

interface KpiContent {
  value: ReactNode;
  delta?: ReactNode;
  caption: ReactNode;
}

// Một thẻ: giá trị và % so với kỳ trước trên cùng một dòng; phần lỗi thì hiện "—" kèm lý do.
// `content` là undefined khi đang tải, null khi phần đó lỗi.
function KpiCard({
  label,
  content,
  error
}: {
  label: string;
  content: KpiContent | null | undefined;
  error?: DashboardPartError | null;
}) {
  if (content === undefined) {
    return <StatCard label={label} value={<Skeleton className='h-8 w-24' />} caption=' ' />;
  }
  if (content === null) {
    return (
      <StatCard
        label={label}
        value='—'
        caption={error?.message ?? 'Chưa có số liệu'}
        className='h-full'
      />
    );
  }
  return (
    <StatCard
      label={label}
      value={
        <span className='flex flex-wrap items-baseline gap-x-2'>
          {content.value}
          {content.delta}
        </span>
      }
      caption={content.caption}
      className='hover:border-primary/40 h-full transition-colors'
    />
  );
}

const cardLinkClass =
  'block min-w-0 rounded-lg focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]';

// undefined khi đang tải, null khi lỗi, còn lại là nội dung thẻ
function contentOf<T>(
  part: { data: T | null } | undefined,
  isLoading: boolean,
  build: (data: T) => KpiContent
): KpiContent | null | undefined {
  if (isLoading || !part) return undefined;
  return part.data ? build(part.data) : null;
}

// Hàng 6 thẻ số liệu chính
export function KpiCards({ dashboard, isLoading }: KpiCardsProps) {
  const period = dashboard?.period;
  const isDay = period?.kind === DASHBOARD_PERIOD.DAY;
  // Màn Tuyến đi chỉ lọc tối đa 31 ngày: màn Quý/Năm mở với khoảng mặc định của nó
  const routeSearch =
    period && (period.kind === DASHBOARD_PERIOD.DAY || period.kind === DASHBOARD_PERIOD.MONTH)
      ? { from: period.from, to: period.to }
      : {};

  const routes = contentOf(dashboard?.routes, isLoading, (data) => ({
    value: `${formatCount(data.startedCount)}/${formatCount(data.routeDayCount)}`,
    delta: <Delta current={data.startedCount} previous={data.previous.startedCount} />,
    caption:
      data.saleWithoutRouteCount !== null
        ? `${formatCount(data.saleWithoutRouteCount)} Sale không có tuyến`
        : `${formatCount(data.saleWithRouteCount)}/${formatCount(data.activeSaleCount)} Sale có tuyến`
  }));

  const visits = contentOf(dashboard?.visits, isLoading, (data) => {
    const done = data.visitedCount + data.gpsExceptionCount;
    return {
      value: `${formatCount(done)}/${formatCount(data.stopCount)}`,
      delta: (
        <Delta
          current={done}
          previous={data.previous.visitedCount + data.previous.gpsExceptionCount}
        />
      ),
      caption: `${formatPercent(data.progressPercent)} kế hoạch · ${formatCount(data.gpsExceptionCount)} ngoại lệ GPS`
    };
  });

  const revenue = contentOf(dashboard?.revenue, isLoading, (data) => ({
    value: formatMoneyShort(data.revenue),
    delta: <Delta current={data.revenue} previous={data.previous.revenue} />,
    caption:
      data.target !== null
        ? `${formatPercent(data.achievedPercent)} mục tiêu ${formatMoneyShort(data.target)}`
        : `${formatCount(data.completedOrderCount)} đơn hoàn thành`
  }));

  const deliveries = contentOf(dashboard?.deliveries, isLoading, (data) => ({
    value: formatCount(data.deliveredCount),
    delta: <Delta current={data.deliveredCount} previous={data.previous.deliveredCount} />,
    caption: `${formatCount(data.failedAttemptCount)} lần thất bại · thành công ${formatPercent(
      data.successRate === null ? null : data.successRate * 100
    )}`
  }));

  const newCustomers = contentOf(dashboard?.revenue, isLoading, (data) => ({
    value: formatCount(data.newCustomers),
    delta: <Delta current={data.newCustomers} previous={data.previous.newCustomers} />,
    caption: isDay ? 'Sale tạo trong ngày' : 'Sale tạo trong kỳ'
  }));

  const returns = contentOf(dashboard?.returns, isLoading, (data) => ({
    value: formatCount(data.total),
    delta: <Delta current={data.total} previous={data.previousTotal} inverse />,
    caption: `${formatCount(data.return.total)} trả · ${formatCount(data.warranty.total)} bảo hành`
  }));

  return (
    <div className='grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6'>
      <Link to='/sale-routes' search={routeSearch} className={cardLinkClass}>
        <KpiCard label='Tuyến đã chạy' content={routes} error={dashboard?.routes.error} />
      </Link>
      <Link to='/sale-routes' search={routeSearch} className={cardLinkClass}>
        <KpiCard label='Điểm đã ghé' content={visits} error={dashboard?.visits.error} />
      </Link>
      <Link to='/employees/sales' className={cardLinkClass}>
        <KpiCard label='Doanh thu thuần' content={revenue} error={dashboard?.revenue.error} />
      </Link>
      <Link
        to='/delivery'
        search={{ ...FIRST_PAGE, status: DELIVERY_STATUS.DELIVERED }}
        className={cardLinkClass}
      >
        <KpiCard label='Đơn đã giao' content={deliveries} error={dashboard?.deliveries.error} />
      </Link>
      <Link to='/customers' className={cardLinkClass}>
        <KpiCard label='Khách mới' content={newCustomers} error={dashboard?.revenue.error} />
      </Link>
      <Link to='/return' search={FIRST_PAGE} className={cardLinkClass}>
        <KpiCard label='Trả hàng / bảo hành' content={returns} error={dashboard?.returns.error} />
      </Link>
    </div>
  );
}
