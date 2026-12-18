import { DateRangeFilter } from '@/components/date-range-filter';
import { FilterBar, FilterSearch } from '@/components/filter-bar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { DELEGATION_STATUS, type DelegationStatus } from '@/constants';
import { CONTROL_CLASS } from '@/features/employees/shared/components/ui/period-picker';
import { cn } from '@/lib/utils';
import { useSubstituteDeliveryFilters } from '../hooks/use-substitute-delivery-filters';
import { DELEGATION_STATUS_LABEL } from './delegation-status-badge';

const ALL_VALUE = 'all';
// Ô lọc nằm trên toolbar trắng nên dùng nền card
const FILTER_CONTROL_CLASS = cn(CONTROL_CLASS, 'bg-card');

// Thanh công cụ màn giao thay. Bộ lọc lưu trên URL qua useSubstituteDeliveryFilters
export function SubstituteDeliveryToolbar() {
  const {
    status,
    setStatus,
    keyword: appliedKeyword,
    setKeyword: applyKeyword,
    fromDate,
    toDate,
    setDateRange: applyDateRange,
    absentUserId,
    reset
  } = useSubstituteDeliveryFilters();

  const isFiltered =
    absentUserId !== undefined ||
    appliedKeyword !== undefined ||
    status !== undefined ||
    fromDate !== undefined ||
    toDate !== undefined;

  return (
    // Chỉ có một bộ lọc phụ (trạng thái) nên để ngay trên thanh, không cần popover "Bộ lọc"
    <FilterBar aria-label='Bộ lọc giao thay' onClearAll={reset} isFiltered={isFiltered}>
      <FilterSearch
        aria-label='Tìm kiếm giao thay'
        placeholder='Tìm theo tên nhân viên...'
        value={appliedKeyword}
        onSearch={applyKeyword}
      />

      <Select
        value={status ?? ALL_VALUE}
        onValueChange={(value) =>
          setStatus(value === ALL_VALUE ? undefined : (value as DelegationStatus))
        }
      >
        <SelectTrigger
          className={cn(FILTER_CONTROL_CLASS, 'w-48')}
          aria-label='Lọc theo trạng thái'
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>Tất cả trạng thái</SelectItem>
          {Object.values(DELEGATION_STATUS).map((value) => (
            <SelectItem key={value} value={value}>
              {DELEGATION_STATUS_LABEL[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Một ô chọn khoảng ngày: hai lịch cạnh nhau để chọn hai mốc bất kì,
          bấm lại sau khi đã chọn đủ thì bắt đầu khoảng mới */}
      <DateRangeFilter
        aria-label='Lọc theo khoảng ngày giao thay'
        placeholder='Chọn khoảng ngày'
        from={fromDate}
        to={toDate}
        onChange={(range) => applyDateRange({ fromDate: range.from, toDate: range.to })}
      />
    </FilterBar>
  );
}
