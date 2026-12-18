export const DASHBOARD_PERIOD = {
  DAY: 'day',
  MONTH: 'month',
  QUARTER: 'quarter',
  YEAR: 'year'
} as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIOD)[keyof typeof DASHBOARD_PERIOD];

export const DASHBOARD_PERIOD_LABEL: Record<DashboardPeriod, string> = {
  [DASHBOARD_PERIOD.DAY]: 'Ngày',
  [DASHBOARD_PERIOD.MONTH]: 'Tháng',
  [DASHBOARD_PERIOD.QUARTER]: 'Quý',
  [DASHBOARD_PERIOD.YEAR]: 'Năm'
};
