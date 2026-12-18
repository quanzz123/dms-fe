import { Link } from '@tanstack/react-router';
import { Icons } from '@/components/icons';
import { RouteStatusBadge } from '@/features/sale-routes/components/route-status-badge';
import { PERIOD_TYPE } from '@/features/employees/shared/constants';
import {
  SALE_TARGET_STATUS,
  type Dashboard,
  type DashboardRevenueSale,
  type SaleTargetStatus
} from '../api/types';
import { DASHBOARD_PERIOD } from '../constants';
import { formatCount, formatMoneyShort, formatPercent, quarterOf } from '../utils';
import { DashboardCard, PartContent, ProgressBar } from './dashboard-card';

const LIST_CLASS = 'flex max-h-80 flex-col gap-3 overflow-y-auto pr-1';

const TARGET_TONE: Record<SaleTargetStatus, 'danger' | 'warning' | 'primary'> = {
  [SALE_TARGET_STATUS.NO_TARGET]: 'danger',
  [SALE_TARGET_STATUS.BEHIND]: 'warning',
  [SALE_TARGET_STATUS.ON_TRACK]: 'primary'
};

const viewAllClass = 'text-primary inline-flex items-center gap-1 font-medium hover:underline';

function SaleRevenueRow({
  sale,
  expectedPercent
}: {
  sale: DashboardRevenueSale;
  expectedPercent: number | null;
}) {
  return (
    <li className='flex flex-col gap-1.5'>
      <div className='flex items-baseline justify-between gap-2 text-sm'>
        <span className='min-w-0 truncate font-medium'>
          {sale.fullName}
          {sale.userStatus !== 'active' && (
            <span className='text-muted-foreground ml-1 font-normal'>(đã nghỉ)</span>
          )}
        </span>
        <span className='shrink-0 tabular-nums'>
          {formatMoneyShort(sale.revenue)}
          <span className='text-muted-foreground'>
            {sale.target !== null ? ` / ${formatMoneyShort(sale.target)}` : ''}
          </span>
        </span>
      </div>
      <ProgressBar
        value={sale.achievedPercent}
        tone={TARGET_TONE[sale.status]}
        marker={sale.status === SALE_TARGET_STATUS.NO_TARGET ? null : expectedPercent}
      />
      <div className='text-muted-foreground flex justify-between text-xs'>
        <span>
          {sale.status === SALE_TARGET_STATUS.NO_TARGET
            ? 'Chưa có mục tiêu'
            : `Đạt ${formatPercent(sale.achievedPercent)}`}
        </span>
        <span>{formatCount(sale.completedOrderCount)} đơn</span>
      </div>
    </li>
  );
}

// Màn Tháng / Năm: doanh thu từng Sale so với mục tiêu; chậm nhất lên trước
export function SaleRevenueList({
  dashboard,
  isLoading,
  onRetry
}: {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
  onRetry: () => void;
}) {
  const period = dashboard?.period;
  const isYear = period?.kind === DASHBOARD_PERIOD.YEAR;
  const isQuarter = period?.kind === DASHBOARD_PERIOD.QUARTER;
  const employeeSearch = period
    ? {
        periodType: isYear ? PERIOD_TYPE.YEAR : isQuarter ? PERIOD_TYPE.QUARTER : PERIOD_TYPE.MONTH,
        period: isYear
          ? period.date.slice(0, 4)
          : isQuarter
            ? `Q${quarterOf(period.date)}/${period.date.slice(0, 4)}`
            : period.date.slice(0, 7)
      }
    : {};

  return (
    <DashboardCard
      title='Doanh thu theo Sale'
      description={
        period?.expectedPercent !== null && period?.expectedPercent !== undefined
          ? `Vạch dọc là mức kỳ vọng tới hôm nay: ${formatPercent(period.expectedPercent)}`
          : undefined
      }
      action={
        <Link to='/employees/sales' search={employeeSearch} className={viewAllClass}>
          Xem nhân viên
          <Icons.chevronRight className='size-4' aria-hidden='true' />
        </Link>
      }
    >
      <PartContent part={dashboard?.revenue} isLoading={isLoading} onRetry={onRetry}>
        {(revenue) =>
          revenue.bySale.length === 0 ? (
            <p className='text-muted-foreground py-8 text-center text-sm'>Chưa có Sale nào</p>
          ) : (
            <ul className={LIST_CLASS}>
              {revenue.bySale.map((sale) => (
                <SaleRevenueRow
                  key={sale.saleUserId}
                  sale={sale}
                  expectedPercent={revenue.expectedPercent}
                />
              ))}
            </ul>
          )
        }
      </PartContent>
    </DashboardCard>
  );
}

// Màn Ngày: tiến độ tuyến của từng Sale hôm nay; tuyến chưa bắt đầu và chậm nhất lên trước
export function SaleProgressList({
  dashboard,
  isLoading,
  onRetry
}: {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
  onRetry: () => void;
}) {
  const period = dashboard?.period;
  const routeSearch = period ? { from: period.from, to: period.to } : {};

  return (
    <DashboardCard
      title='Tiến độ theo Sale'
      description='Điểm đã ghé / kế hoạch, đơn lên trong tuyến và doanh thu trong ngày'
      action={
        <Link to='/sale-routes' search={routeSearch} className={viewAllClass}>
          Xem tuyến đi
          <Icons.chevronRight className='size-4' aria-hidden='true' />
        </Link>
      }
    >
      <PartContent part={dashboard?.saleProgress} isLoading={isLoading} onRetry={onRetry}>
        {({ items }) =>
          items.length === 0 ? (
            <p className='text-muted-foreground py-8 text-center text-sm'>
              Không có tuyến nào trong ngày
            </p>
          ) : (
            <ul className={LIST_CLASS}>
              {items.map((item) => {
                const done = item.visitedCount + item.gpsExceptionCount;
                return (
                  <li key={item.routeDayId} className='flex flex-col gap-1.5'>
                    <div className='flex items-center justify-between gap-2 text-sm'>
                      <span className='min-w-0 truncate font-medium' title={item.name}>
                        {item.sale.fullName ?? `#${item.sale.id}`}
                      </span>
                      <RouteStatusBadge status={item.status} />
                    </div>
                    <ProgressBar
                      value={item.progressPercent}
                      tone={item.skippedCount > 0 ? 'warning' : 'primary'}
                    />
                    <div className='text-muted-foreground flex justify-between gap-2 text-xs'>
                      <span className='tabular-nums'>
                        {formatCount(done)}/{formatCount(item.stopCount)} điểm
                        {item.skippedCount > 0 && ` · ${formatCount(item.skippedCount)} không ghé`}
                        {` · ${formatCount(item.orderCount)} đơn`}
                      </span>
                      {/* Doanh thu thuần trong ngày (POS, đơn đã hoàn thành); số đơn bên trái là đơn lên trong tuyến */}
                      <span className='tabular-nums'>
                        {item.revenue === null ? '—' : formatMoneyShort(item.revenue)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        }
      </PartContent>
    </DashboardCard>
  );
}
