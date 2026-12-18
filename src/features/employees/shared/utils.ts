import { PERIOD_TYPE } from './constants';
import { parsePeriodValue } from './components/ui/period-picker';
import type { EmployeeListFilterParams, EmployeeListParams } from './api/types';

export function toEmployeeListParams({
  page,
  pageSize,
  keyword,
  status,
  achievement,
  hasPassword,
  periodType,
  periodValue,
  from,
  to
}: EmployeeListFilterParams): EmployeeListParams {
  const common = {
    limit: pageSize,
    offset: (page - 1) * pageSize,
    search: keyword?.trim() || undefined,
    status: status && status !== 'all' ? status : undefined,
    achievement,
    hasPassword
  };

  // Khoảng ngày không dùng chung với kỳ: có khoảng ngày thì chỉ gửi from/to
  if (from && to) return { ...common, from, to };

  const { year, index } = parsePeriodValue(periodType, periodValue);
  return {
    ...common,
    period: periodType,
    year,
    month: periodType === PERIOD_TYPE.MONTH ? index : undefined,
    quarter: periodType === PERIOD_TYPE.QUARTER ? index : undefined
  };
}
