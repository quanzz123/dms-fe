import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api-error';
import { dashboardQueryOptions } from '../api/queries';
import { DASHBOARD_PERIOD } from '../constants';
import type { OverviewSearch } from '../schemas/search';
import { rangeLabel, todayParam } from '../utils';
import { AttentionList } from './attention-list';
import { CompareDatePicker } from './compare-date-picker';
import { MainChart, RevenueCumulativeChart, VisitResultBar } from './charts';
import { DeliveryCard, ReturnsCard, VisitQualityCard } from './detail-cards';
import { KpiCards } from './kpi-cards';
import { PeriodSwitcher } from './period-switcher';
import { SaleProgressList, SaleRevenueList } from './sale-lists';

// Trang Tổng quan: kỳ lấy từ URL (?period=&date=), mỗi khối tự báo lỗi phần của mình
export function OverviewPage({ search }: { search: OverviewSearch }) {
  const navigate = useNavigate({ from: '/overview' });
  const today = todayParam();
  const period = search.period;
  const date = search.date && search.date <= today ? search.date : today;

  const isDay = period === DASHBOARD_PERIOD.DAY;
  // Ngày so sánh chỉ áp dụng ở màn Ngày và phải trước ngày đang xem
  const compareDate =
    isDay && search.compareDate && search.compareDate < date ? search.compareDate : undefined;

  const query = useQuery(dashboardQueryOptions({ period, date, compareDate }));
  const dashboard = query.data;
  // Lần đầu (chưa có dữ liệu cũ) mới hiện skeleton; đổi kỳ thì giữ số cũ, làm mờ
  const isLoading = query.isPending;
  const onRetry = () => void query.refetch();
  // Dữ liệu cũ của kỳ khác đang hiện trong lúc chờ kỳ mới: bố cục theo kỳ của dữ liệu
  const shownIsDay = dashboard ? dashboard.period.kind === DASHBOARD_PERIOD.DAY : isDay;

  const props = { dashboard, isLoading, onRetry };

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-semibold'>Tổng quan</h1>
          <div className='text-muted-foreground flex flex-wrap items-center gap-x-1.5 text-sm'>
            {dashboard ? (
              <>
                <span>
                  Số liệu {rangeLabel(dashboard.period.from, dashboard.period.to)} · so với
                </span>
                {isDay && shownIsDay ? (
                  <CompareDatePicker
                    value={dashboard.period.previousFrom}
                    date={dashboard.period.date}
                    onPick={(next) =>
                      void navigate({
                        search: {
                          period,
                          date: date === today ? undefined : date,
                          compareDate: next
                        },
                        replace: true
                      })
                    }
                  />
                ) : (
                  <span>
                    {rangeLabel(dashboard.period.previousFrom, dashboard.period.previousTo)}
                  </span>
                )}
              </>
            ) : (
              <span>Đang tải số liệu…</span>
            )}
          </div>
        </div>
        <PeriodSwitcher
          period={period}
          date={date}
          today={today}
          onChange={(next) =>
            void navigate({
              search: {
                period: next.period,
                date: next.date === today ? undefined : next.date
              },
              replace: true
            })
          }
        />
      </div>

      {query.isError && !dashboard ? (
        <div className='bg-card flex flex-col items-center gap-3 rounded-lg border px-4 py-12 text-center'>
          <Icons.alertCircle className='text-destructive size-6' aria-hidden='true' />
          <p className='text-sm'>
            {getApiErrorMessage(query.error, 'Không tải được số liệu tổng quan')}
          </p>
          <Button type='button' variant='outline' onClick={onRetry} disabled={query.isFetching}>
            <Icons.refresh aria-hidden='true' />
            Thử lại
          </Button>
        </div>
      ) : (
        <div
          className={
            query.isPlaceholderData
              ? 'flex flex-col gap-4 opacity-60 transition-opacity'
              : 'flex flex-col gap-4'
          }
          aria-busy={query.isFetching}
        >
          <KpiCards dashboard={dashboard} isLoading={isLoading} />

          <div className='grid gap-4 lg:grid-cols-3'>
            <MainChart {...props} />
            {shownIsDay ? <SaleProgressList {...props} /> : <SaleRevenueList {...props} />}
          </div>

          <div className='grid gap-4 lg:grid-cols-2'>
            <AttentionList {...props} />
            {shownIsDay ? <VisitResultBar {...props} /> : <RevenueCumulativeChart {...props} />}
          </div>

          <div className='grid gap-4 lg:grid-cols-3'>
            <DeliveryCard {...props} />
            <VisitQualityCard {...props} />
            <ReturnsCard {...props} />
          </div>
        </div>
      )}
    </div>
  );
}
