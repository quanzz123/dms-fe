import type { ReactNode } from 'react';
import {
  FILTER_CONTROL_CLASS,
  FilterBar,
  FilterField,
  FilterMenu,
  FilterSearch,
  type FilterChip
} from '@/components/filter-bar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  EMPLOYEE_STATUS,
  EMPLOYEE_STATUS_LABEL,
  HAS_PASSWORD_LABEL,
  KPI_ACHIEVEMENT_LABEL,
  PERIOD_TYPE,
  type EmployeeStatus,
  type KpiAchievement,
  type PeriodType
} from '../constants';
import type { EmployeesToolbarFilters } from '../api/types';
import { DateRangeFilter } from '@/components/date-range-filter';
import { formatDate } from '@/shared/utils';
import { getDefaultPeriodValue, parsePeriodValue, PeriodPicker } from './ui/period-picker';

const ALL_VALUE = 'all';

interface EmployeesToolbarProps {
  searchAriaLabel: string;
  periodAriaLabel: string;
  filters: EmployeesToolbarFilters;
  onFiltersChange: (filters: EmployeesToolbarFilters) => void;
  onReset: () => void;
  // Hiện bộ lọc "Trạng thái KPI" (chỉ danh sách nhân viên kinh doanh)
  showKpiFilter?: boolean;
  // Hiện bộ lọc "Mật khẩu" đã / chưa cấp (chỉ danh sách nhân viên kinh doanh)
  showPasswordFilter?: boolean;
  // Hiện bộ lọc khoảng ngày (từ - đến) trong menu "Bộ lọc", thay cho kỳ khi được chọn (hiện dùng ở danh sách nhân viên giao hàng)
  showDateRange?: boolean;
  // Nút hành động đặt ở cuối thanh công cụ
  actions?: ReactNode;
}

export function EmployeesToolbar({
  searchAriaLabel,
  periodAriaLabel,
  filters,
  onFiltersChange,
  onReset,
  showKpiFilter = false,
  showPasswordFilter = false,
  showDateRange = false,
  actions
}: EmployeesToolbarProps) {
  const handlePeriodTypeChange = (periodType: PeriodType) => {
    const { year } = parsePeriodValue(filters.periodType, filters.periodValue);
    onFiltersChange({
      ...filters,
      periodType,
      periodValue: getDefaultPeriodValue(periodType, year),
      from: undefined,
      to: undefined
    });
  };

  // Có khoảng ngày thì kỳ không còn tác dụng (hai kiểu lọc không dùng chung)
  const hasDateRange = showDateRange && Boolean(filters.from && filters.to);

  // Trạng thái mặc định là "Hoạt động": chỉ tính là đang lọc khi chọn khác
  const status = filters.status ?? ALL_VALUE;
  const chips: FilterChip[] = [];
  if (status !== EMPLOYEE_STATUS.ACTIVE) {
    chips.push({
      key: 'status',
      label: 'Trạng thái',
      value: status === ALL_VALUE ? 'Tất cả' : EMPLOYEE_STATUS_LABEL[status as EmployeeStatus],
      onRemove: () => onFiltersChange({ ...filters, status: EMPLOYEE_STATUS.ACTIVE })
    });
  }
  if (showKpiFilter && filters.achievement) {
    chips.push({
      key: 'achievement',
      label: 'KPI',
      value: KPI_ACHIEVEMENT_LABEL[filters.achievement],
      onRemove: () => onFiltersChange({ ...filters, achievement: undefined })
    });
  }

  if (showPasswordFilter && filters.hasPassword !== undefined) {
    chips.push({
      key: 'hasPassword',
      label: 'Mật khẩu',
      value: HAS_PASSWORD_LABEL[String(filters.hasPassword) as keyof typeof HAS_PASSWORD_LABEL],
      onRemove: () => onFiltersChange({ ...filters, hasPassword: undefined })
    });
  }

  if (hasDateRange) {
    chips.push({
      key: 'dateRange',
      label: 'Ngày',
      value: `${formatDate(filters.from)} - ${formatDate(filters.to)}`,
      onRemove: () => onFiltersChange({ ...filters, from: undefined, to: undefined })
    });
  }

  const resetMenuFilters = () =>
    onFiltersChange({
      ...filters,
      status: EMPLOYEE_STATUS.ACTIVE,
      achievement: undefined,
      hasPassword: undefined,
      from: undefined,
      to: undefined
    });

  return (
    <FilterBar
      actions={actions}
      chips={chips}
      onClearAll={onReset}
      // Kỳ ban đầu là tháng hiện tại: đổi kỳ cũng tính là đang lọc
      isFiltered={
        Boolean(filters.keyword) ||
        chips.length > 0 ||
        filters.periodValue !== getDefaultPeriodValue(PERIOD_TYPE.MONTH)
      }
    >
      <FilterSearch
        aria-label={searchAriaLabel}
        placeholder='Tìm theo tên nhân viên...'
        value={filters.keyword}
        onSearch={(keyword) => onFiltersChange({ ...filters, keyword })}
      />

      <PeriodPicker
        periodType={filters.periodType}
        periodValue={filters.periodValue}
        ariaLabel={periodAriaLabel}
        muted={hasDateRange}
        onChange={(periodValue) =>
          onFiltersChange({ ...filters, periodValue, from: undefined, to: undefined })
        }
        onPeriodTypeChange={handlePeriodTypeChange}
      />

      <FilterMenu activeCount={chips.length} onReset={resetMenuFilters}>
        {showDateRange && (
          <FilterField label='Khoảng ngày'>
            <DateRangeFilter
              aria-label='Lọc theo khoảng ngày'
              from={filters.from}
              to={filters.to}
              onChange={({ from, to }) => onFiltersChange({ ...filters, from, to })}
            />
          </FilterField>
        )}

        <FilterField label='Trạng thái'>
          <Select
            value={status}
            onValueChange={(value) =>
              onFiltersChange({ ...filters, status: value as EmployeeStatus | 'all' })
            }
          >
            <SelectTrigger
              className={`${FILTER_CONTROL_CLASS} w-full`}
              aria-label='Lọc theo trạng thái'
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Tất cả</SelectItem>
              {(Object.keys(EMPLOYEE_STATUS_LABEL) as EmployeeStatus[]).map((value) => (
                <SelectItem key={value} value={value}>
                  {EMPLOYEE_STATUS_LABEL[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        {showKpiFilter && (
          <FilterField label='Trạng thái KPI'>
            <Select
              value={filters.achievement ?? ALL_VALUE}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  achievement: value === ALL_VALUE ? undefined : (value as KpiAchievement)
                })
              }
            >
              <SelectTrigger
                className={`${FILTER_CONTROL_CLASS} w-full`}
                aria-label='Lọc theo trạng thái KPI'
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>Tất cả</SelectItem>
                {(Object.keys(KPI_ACHIEVEMENT_LABEL) as KpiAchievement[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {KPI_ACHIEVEMENT_LABEL[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
        )}

        {showPasswordFilter && (
          <FilterField label='Mật khẩu'>
            <Select
              value={filters.hasPassword === undefined ? ALL_VALUE : String(filters.hasPassword)}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  hasPassword: value === ALL_VALUE ? undefined : value === 'true'
                })
              }
            >
              <SelectTrigger
                className={`${FILTER_CONTROL_CLASS} w-full`}
                aria-label='Lọc theo tài khoản đã cấp mật khẩu'
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>Tất cả</SelectItem>
                <SelectItem value='true'>{HAS_PASSWORD_LABEL.true}</SelectItem>
                <SelectItem value='false'>{HAS_PASSWORD_LABEL.false}</SelectItem>
              </SelectContent>
            </Select>
          </FilterField>
        )}
      </FilterMenu>
    </FilterBar>
  );
}
