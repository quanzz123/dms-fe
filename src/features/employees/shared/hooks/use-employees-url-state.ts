import type { PaginationState } from '@tanstack/react-table';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { getDefaultPeriodValue } from '../components/ui/period-picker';
import type { EmployeesToolbarFilters } from '../api/types';
import {
  EMPLOYEE_STATUS,
  PERIOD_TYPE,
  type EmployeeStatus,
  type KpiAchievement,
  type PeriodType
} from '../constants';

// Dùng chung cho các trang con của /employees: điều hướng tại trang hiện tại (không đặt `from`,
// vì `from: '/employees'` sẽ đưa về trang cha)
type EmployeesNavigate = (opts: {
  replace?: boolean;
  search: (prev: Record<string, unknown>) => Record<string, unknown>;
}) => Promise<void>;

const DEFAULT_PAGE_SIZE = 10;
const DEFAULT_STATUS = EMPLOYEE_STATUS.ACTIVE;
const DEFAULT_PERIOD_TYPE: PeriodType = PERIOD_TYPE.MONTH;

// Bộ lọc + phân trang lưu trên URL (search params của các trang /employees/*);
// giá trị mặc định được bỏ khỏi URL để link gọn và kỳ mặc định luôn là kỳ hiện tại.
export function useEmployeesUrlState() {
  const search = useSearch({ strict: false }) as {
    keyword?: string;
    status?: EmployeeStatus | 'all';
    achievement?: KpiAchievement;
    hasPassword?: boolean;
    periodType?: PeriodType;
    period?: string;
    from?: string;
    to?: string;
    page?: number;
    perPage?: number;
  };
  const navigate = useNavigate() as EmployeesNavigate;

  const periodType = search.periodType ?? DEFAULT_PERIOD_TYPE;
  const filters: EmployeesToolbarFilters = {
    keyword: search.keyword,
    status: search.status ?? DEFAULT_STATUS,
    achievement: search.achievement,
    hasPassword: search.hasPassword,
    periodType,
    periodValue: search.period ?? getDefaultPeriodValue(periodType),
    from: search.from,
    to: search.to
  };
  const pagination: PaginationState = {
    pageIndex: (search.page ?? 1) - 1,
    pageSize: search.perPage ?? DEFAULT_PAGE_SIZE
  };

  const setFilters = (next: EmployeesToolbarFilters) => {
    void navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        keyword: next.keyword || undefined,
        status: next.status === DEFAULT_STATUS ? undefined : next.status,
        achievement: next.achievement,
        hasPassword: next.hasPassword,
        // Khoảng ngày và kỳ không dùng chung: có khoảng ngày thì bỏ kỳ khỏi URL
        periodType:
          next.from || next.periodType === DEFAULT_PERIOD_TYPE ? undefined : next.periodType,
        period:
          next.from || next.periodValue === getDefaultPeriodValue(next.periodType)
            ? undefined
            : next.periodValue,
        from: next.from || undefined,
        to: next.to || undefined,
        // Đổi bộ lọc thì quay về trang 1
        page: undefined
      })
    });
  };

  const resetFilters = () => {
    void navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        keyword: undefined,
        status: undefined,
        achievement: undefined,
        hasPassword: undefined,
        periodType: undefined,
        period: undefined,
        from: undefined,
        to: undefined,
        page: undefined
      })
    });
  };

  const setPagination: React.Dispatch<React.SetStateAction<PaginationState>> = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    void navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        page: next.pageIndex === 0 ? undefined : next.pageIndex + 1,
        perPage: next.pageSize === DEFAULT_PAGE_SIZE ? undefined : next.pageSize
      })
    });
  };

  return { filters, pagination, setFilters, resetFilters, setPagination };
}
