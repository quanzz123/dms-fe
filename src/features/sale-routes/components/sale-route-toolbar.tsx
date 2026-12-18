import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { DateRangeFilter } from '@/components/date-range-filter';
import { ROUTE_STATUS } from '@/constants';
import {
  FILTER_CONTROL_CLASS,
  FilterBar,
  FilterField,
  FilterMenu,
  FilterSearch,
  type FilterChip
} from '@/components/filter-bar';
import { saleEmployeesQueryOptions } from '../api/queries';
import type { ApiRouteStatus } from '../api/types';
import { STATUS_CONFIG } from './route-status-badge';

export function SaleRouteToolbar() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as Record<string, unknown>;
  const searchParam = (search.search as string) || '';
  const status = (search.status as ApiRouteStatus) || undefined;
  const saleUserId = (search.saleUserId as string) || undefined;

  const { data: saleEmployees = [] } = useQuery(saleEmployeesQueryOptions());

  const applySearch = (value: string | undefined) => {
    void (navigate as any)({
      search: (prev: Record<string, unknown>) => ({ ...prev, page: 1, search: value })
    });
  };

  const handleStatusChange = (val: string) => {
    void (navigate as any)({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        page: 1,
        status: val === 'all' ? undefined : (val as ApiRouteStatus)
      })
    });
  };

  const saleEmployeeOptions = saleEmployees.map((emp) => ({
    value: String(emp.id),
    label: emp.fullName
  }));

  const handleEmployeeChange = (val?: string) => {
    void (navigate as any)({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        page: 1,
        saleUserId: val
      })
    });
  };

  const handleRangeChange = (range: { from?: string; to?: string }) => {
    void (navigate as any)({
      search: (prev: Record<string, unknown>) => ({ ...prev, page: 1, ...range })
    });
  };

  const chips: FilterChip[] = [];
  if (saleUserId) {
    chips.push({
      key: 'sale',
      label: 'Nhân viên',
      value: saleEmployeeOptions.find((option) => option.value === saleUserId)?.label ?? saleUserId,
      onRemove: () => handleEmployeeChange(undefined)
    });
  }
  if (status) {
    chips.push({
      key: 'status',
      label: 'Trạng thái',
      value: STATUS_CONFIG[status]?.label ?? status,
      onRemove: () => handleStatusChange('all')
    });
  }

  const resetMenuFilters = () => {
    void (navigate as any)({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        page: 1,
        status: undefined,
        saleUserId: undefined
      })
    });
  };

  const handleClearFilters = () => {
    void (navigate as any)({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        page: 1,
        search: undefined,
        status: undefined,
        from: undefined,
        to: undefined,
        saleUserId: undefined
      })
    });
  };

  return (
    <FilterBar
      aria-label='Bộ lọc tuyến đi'
      chips={chips}
      onClearAll={handleClearFilters}
      isFiltered={Boolean(searchParam || search.from || search.to) || chips.length > 0}
    >
      <FilterSearch
        aria-label='Tìm tên tuyến'
        placeholder='Tìm tên tuyến'
        value={searchParam || undefined}
        onSearch={applySearch}
      />

      <DateRangeFilter
        aria-label='Lọc theo khoảng ngày'
        from={search.from as string | undefined}
        to={search.to as string | undefined}
        onChange={handleRangeChange}
      />

      <FilterMenu activeCount={chips.length} onReset={resetMenuFilters}>
        <FilterField label='Nhân viên'>
          <SearchableSelect
            aria-label='Nhân viên'
            className={`${FILTER_CONTROL_CLASS} w-full`}
            options={saleEmployeeOptions}
            value={saleUserId}
            onValueChange={handleEmployeeChange}
            allLabel='Tất cả nhân viên'
            searchPlaceholder='Tìm tên nhân viên...'
            emptyText='Không tìm thấy nhân viên'
          />
        </FilterField>
        <FilterField label='Trạng thái'>
          <Select value={status || 'all'} onValueChange={handleStatusChange}>
            <SelectTrigger className={`${FILTER_CONTROL_CLASS} w-full`} aria-label='Trạng thái'>
              <SelectValue placeholder='Trạng thái' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Tất cả trạng thái</SelectItem>
              {(Object.keys(STATUS_CONFIG) as ApiRouteStatus[])
                .filter((value) => value !== ROUTE_STATUS.NOT_STARTED)
                .map((value) => (
                  <SelectItem key={value} value={value}>
                    {STATUS_CONFIG[value].label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </FilterField>
      </FilterMenu>
    </FilterBar>
  );
}
