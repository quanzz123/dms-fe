import { FILTER_CONTROL_CLASS, FilterBar, FilterSearch } from '@/components/filter-bar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import type { AccountFilters, AccountStatus } from '../api/types';
import { ACCOUNT_FILTER_STATUSES, ACCOUNT_STATUS_LABEL } from '../constants';

const ALL_VALUE = 'all';

interface CmsAccountsToolbarProps {
  filters: AccountFilters;
  onFiltersChange: (filters: AccountFilters) => void;
}

// Chỉ có một bộ lọc phụ nên để ngay trên thanh, không cần popover "Bộ lọc"
export function CmsAccountsToolbar({ filters, onFiltersChange }: CmsAccountsToolbarProps) {
  return (
    <FilterBar
      aria-label='Bộ lọc tài khoản CMS'
      onClearAll={() => onFiltersChange({ ...filters, searchString: undefined, status: undefined })}
      isFiltered={Boolean(filters.searchString || filters.status)}
    >
      <FilterSearch
        aria-label='Tìm kiếm tài khoản CMS'
        placeholder='Tìm theo tên hoặc email...'
        value={filters.searchString}
        onSearch={(searchString) => onFiltersChange({ ...filters, searchString })}
      />

      <Select
        value={filters.status ?? ALL_VALUE}
        onValueChange={(value) =>
          onFiltersChange({
            ...filters,
            status: value === ALL_VALUE ? undefined : (value as AccountStatus)
          })
        }
      >
        <SelectTrigger
          className={`${FILTER_CONTROL_CLASS} bg-card w-48`}
          aria-label='Lọc theo trạng thái'
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>Tất cả trạng thái</SelectItem>
          {ACCOUNT_FILTER_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {ACCOUNT_STATUS_LABEL[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FilterBar>
  );
}
