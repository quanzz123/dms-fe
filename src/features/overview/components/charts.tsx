import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis
} from 'recharts';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from '@/components/ui/chart';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatVnd } from '@/shared/utils';
import type { Dashboard, DashboardRevenue, DashboardVisits } from '../api/types';
import { DASHBOARD_PERIOD, type DashboardPeriod } from '../constants';
import {
  bucketLabel,
  bucketTooltipLabel,
  formatCount,
  formatMoneyShort,
  formatPercent,
  rangeLabel
} from '../utils';
import { DashboardCard, PartContent } from './dashboard-card';

const CHART_CLASS = 'aspect-auto h-72 w-full';

const visitBarConfig = {
  planned: { label: 'Kế hoạch', color: 'var(--muted-foreground)' },
  visited: { label: 'Đã ghé', color: 'var(--primary)' }
} satisfies ChartConfig;

const visitLineConfig = {
  cumulative: { label: 'Đã ghé (lũy kế)', color: 'var(--primary)' },
  visited: { label: 'Trong giờ', color: 'var(--chart-2)' }
} satisfies ChartConfig;

const revenueBarConfig = {
  revenue: { label: 'Doanh thu thuần', color: 'var(--primary)' }
} satisfies ChartConfig;

const revenueLineConfig = {
  cumulative: { label: 'Thực tế (lũy kế)', color: 'var(--primary)' },
  targetCumulative: { label: 'Mục tiêu', color: 'var(--muted-foreground)' }
} satisfies ChartConfig;

// Dòng giá trị trong tooltip: chấm màu, tên, số đã định dạng
function tooltipRow(
  config: ChartConfig,
  format: (value: number) => string
): (value: unknown, name: unknown) => React.ReactNode {
  return (value, name) => {
    const key = String(name);
    const item = config[key];
    return (
      <div className='flex w-full items-center gap-2'>
        <span
          className='size-2.5 shrink-0 rounded-[2px]'
          style={{ background: item?.color }}
          aria-hidden='true'
        />
        <span className='text-muted-foreground'>{item?.label ?? key}</span>
        <span className='text-foreground ml-auto font-mono font-medium tabular-nums'>
          {format(Number(value))}
        </span>
      </div>
    );
  };
}

function VisitsByBucket({ visits, period }: { visits: DashboardVisits; period: DashboardPeriod }) {
  if (period === DASHBOARD_PERIOD.DAY) {
    const planned = visits.stopCount;
    return (
      <ChartContainer config={visitLineConfig} className={CHART_CLASS}>
        <LineChart data={visits.series} margin={{ left: 0, right: 12, top: 12 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey='bucket'
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value: string) => bucketLabel(period, value)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={36}
            allowDecimals={false}
            domain={[0, (max: number) => Math.max(max, planned)]}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) =>
                  bucketTooltipLabel(period, String(payload?.[0]?.payload?.bucket ?? ''))
                }
                formatter={tooltipRow(visitLineConfig, formatCount)}
              />
            }
          />
          {planned > 0 && (
            <ReferenceLine
              y={planned}
              stroke='var(--muted-foreground)'
              strokeDasharray='6 4'
              label={{
                value: `Kế hoạch ${formatCount(planned)}`,
                position: 'insideTopRight',
                fill: 'var(--muted-foreground)',
                fontSize: 12
              }}
            />
          )}
          <Line
            dataKey='cumulative'
            type='monotone'
            stroke='var(--color-cumulative)'
            strokeWidth={2}
            dot={false}
          />
          <Line
            dataKey='visited'
            type='monotone'
            stroke='var(--color-visited)'
            strokeWidth={1.5}
            strokeOpacity={0.6}
            dot={false}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </LineChart>
      </ChartContainer>
    );
  }

  return (
    <ChartContainer config={visitBarConfig} className={CHART_CLASS}>
      <BarChart data={visits.series} margin={{ left: 0, right: 12, top: 12 }} barGap={2}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey='bucket'
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval='preserveStartEnd'
          tickFormatter={(value: string) => bucketLabel(period, value)}
        />
        <YAxis tickLine={false} axisLine={false} width={36} allowDecimals={false} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) =>
                bucketTooltipLabel(period, String(payload?.[0]?.payload?.bucket ?? ''))
              }
              formatter={tooltipRow(visitBarConfig, formatCount)}
            />
          }
        />
        <Bar
          dataKey='planned'
          fill='var(--color-planned)'
          fillOpacity={0.35}
          radius={[3, 3, 0, 0]}
        />
        <Bar dataKey='visited' fill='var(--color-visited)' radius={[3, 3, 0, 0]} />
        <ChartLegend content={<ChartLegendContent />} />
      </BarChart>
    </ChartContainer>
  );
}

function RevenueByBucket({
  revenue,
  period
}: {
  revenue: DashboardRevenue;
  period: DashboardPeriod;
}) {
  return (
    <ChartContainer config={revenueBarConfig} className={CHART_CLASS}>
      <BarChart data={revenue.series} margin={{ left: 0, right: 12, top: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey='bucket'
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval='preserveStartEnd'
          tickFormatter={(value: string) => bucketLabel(period, value)}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(value: number) => formatMoneyShort(value)}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) =>
                bucketTooltipLabel(period, String(payload?.[0]?.payload?.bucket ?? ''))
              }
              formatter={tooltipRow(revenueBarConfig, formatVnd)}
            />
          }
        />
        <Bar dataKey='revenue' fill='var(--color-revenue)' radius={[3, 3, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

const CHART_TAB = { VISITS: 'visits', REVENUE: 'revenue' } as const;
type ChartTab = (typeof CHART_TAB)[keyof typeof CHART_TAB];

// Biểu đồ chính: lượt ghé theo giờ / ngày / tháng; màn Tháng / Năm có thêm tab doanh thu
export function MainChart({
  dashboard,
  isLoading,
  onRetry
}: {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
  onRetry: () => void;
}) {
  const [tab, setTab] = useState<ChartTab>(CHART_TAB.VISITS);
  const period = dashboard?.period.kind ?? DASHBOARD_PERIOD.DAY;
  const isDay = period === DASHBOARD_PERIOD.DAY;
  const activeTab = isDay ? CHART_TAB.VISITS : tab;

  const title = activeTab === CHART_TAB.REVENUE ? 'Doanh thu thuần' : 'Lượt ghé thăm';
  const description = isDay
    ? 'Lũy kế lượt check-in theo giờ so với kế hoạch của ngày'
    : period === DASHBOARD_PERIOD.MONTH
      ? 'Theo ngày trong tháng'
      : period === DASHBOARD_PERIOD.QUARTER
        ? 'Theo tháng trong quý'
        : 'Theo tháng trong năm';

  return (
    <DashboardCard
      title={title}
      description={description}
      className='lg:col-span-2'
      action={
        !isDay && (
          <Tabs value={activeTab} onValueChange={(value) => setTab(value as ChartTab)}>
            <TabsList>
              <TabsTrigger value={CHART_TAB.VISITS}>Ghé thăm</TabsTrigger>
              <TabsTrigger value={CHART_TAB.REVENUE}>Doanh thu</TabsTrigger>
            </TabsList>
          </Tabs>
        )
      }
    >
      {activeTab === CHART_TAB.REVENUE ? (
        <PartContent
          part={dashboard?.revenue}
          isLoading={isLoading}
          onRetry={onRetry}
          skeletonClassName='h-72'
        >
          {(revenue) => <RevenueByBucket revenue={revenue} period={period} />}
        </PartContent>
      ) : (
        <PartContent
          part={dashboard?.visits}
          isLoading={isLoading}
          onRetry={onRetry}
          skeletonClassName='h-72'
        >
          {(visits) => <VisitsByBucket visits={visits} period={period} />}
        </PartContent>
      )}
    </DashboardCard>
  );
}

// Màn Tháng / Năm: doanh thu lũy kế thực tế so với đường mục tiêu chia đều theo thời gian
export function RevenueCumulativeChart({
  dashboard,
  isLoading,
  onRetry
}: {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
  onRetry: () => void;
}) {
  const period = dashboard?.period.kind ?? DASHBOARD_PERIOD.MONTH;
  const revenue = dashboard?.revenue.data;

  return (
    <DashboardCard
      title='Doanh thu thuần lũy kế'
      description={
        revenue
          ? revenue.target !== null
            ? `${formatMoneyShort(revenue.revenue)} / mục tiêu ${formatMoneyShort(revenue.target)} · đạt ${formatPercent(revenue.achievedPercent)}, kỳ vọng ${formatPercent(revenue.expectedPercent)}`
            : `${formatMoneyShort(revenue.revenue)} · chưa có mục tiêu`
          : undefined
      }
    >
      <PartContent
        part={dashboard?.revenue}
        isLoading={isLoading}
        onRetry={onRetry}
        skeletonClassName='h-64'
      >
        {(data) => (
          <ChartContainer config={revenueLineConfig} className='aspect-auto h-64 w-full'>
            <LineChart data={data.series} margin={{ left: 0, right: 12, top: 12 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey='bucket'
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval='preserveStartEnd'
                tickFormatter={(value: string) => bucketLabel(period, value)}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={(value: number) => formatMoneyShort(value)}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) =>
                      bucketTooltipLabel(period, String(payload?.[0]?.payload?.bucket ?? ''))
                    }
                    formatter={tooltipRow(revenueLineConfig, formatVnd)}
                  />
                }
              />
              <Line
                dataKey='targetCumulative'
                type='linear'
                stroke='var(--color-targetCumulative)'
                strokeDasharray='6 4'
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                dataKey='cumulative'
                type='monotone'
                stroke='var(--color-cumulative)'
                strokeWidth={2}
                dot={false}
                connectNulls={false}
              />
              <ChartLegend content={<ChartLegendContent />} />
            </LineChart>
          </ChartContainer>
        )}
      </PartContent>
    </DashboardCard>
  );
}

const VISIT_RESULT_SEGMENTS = [
  { key: 'visitedCount', label: 'Đúng vị trí', className: 'bg-emerald-500' },
  {
    key: 'gpsExceptionCount',
    label: 'Ngoại lệ GPS',
    className: 'bg-amber-500'
  },
  { key: 'skippedCount', label: 'Không ghé', className: 'bg-red-500' },
  {
    key: 'pendingCount',
    label: 'Chưa ghé',
    className: 'bg-muted-foreground/30'
  }
] as const;

// Màn Ngày: kết quả các điểm của hôm nay trên một thanh chồng
export function VisitResultBar({
  dashboard,
  isLoading,
  onRetry
}: {
  dashboard: Dashboard | undefined;
  isLoading: boolean;
  onRetry: () => void;
}) {
  return (
    <DashboardCard
      title='Kết quả điểm ghé'
      description={dashboard ? rangeLabel(dashboard.period.from, dashboard.period.to) : undefined}
    >
      <PartContent
        part={dashboard?.visits}
        isLoading={isLoading}
        onRetry={onRetry}
        skeletonClassName='h-32'
      >
        {(visits) =>
          visits.stopCount === 0 ? (
            <p className='text-muted-foreground py-8 text-center text-sm'>
              Không có điểm nào trong kỳ
            </p>
          ) : (
            <div className='flex flex-col gap-4'>
              <div className='flex h-4 w-full overflow-hidden rounded-full'>
                {VISIT_RESULT_SEGMENTS.map((segment) => {
                  const count = visits[segment.key];
                  if (!count) return null;
                  return (
                    <div
                      key={segment.key}
                      className={segment.className}
                      style={{ width: `${(count / visits.stopCount) * 100}%` }}
                      title={`${segment.label}: ${formatCount(count)}`}
                    />
                  );
                })}
              </div>
              <dl className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
                {VISIT_RESULT_SEGMENTS.map((segment) => {
                  const count = visits[segment.key];
                  return (
                    <div key={segment.key} className='flex flex-col gap-0.5'>
                      <dt className='text-muted-foreground flex items-center gap-1.5 text-sm'>
                        <span
                          className={`size-2.5 rounded-[2px] ${segment.className}`}
                          aria-hidden='true'
                        />
                        {segment.label}
                      </dt>
                      <dd className='text-lg font-semibold tabular-nums'>
                        {formatCount(count)}
                        <span className='text-muted-foreground ml-1 text-sm font-normal'>
                          {formatPercent((count / visits.stopCount) * 100)}
                        </span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          )
        }
      </PartContent>
    </DashboardCard>
  );
}
