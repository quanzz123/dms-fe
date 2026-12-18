import { DateRangeFilter } from '@/components/date-range-filter';
import {
  FILTER_CONTROL_CLASS,
  FilterBar,
  FilterField,
  FilterMenu,
  FilterSearch,
  type FilterChip
} from '@/components/filter-bar';
import { CheckboxFilterList } from '@/components/ui/checkbox-filter-list';
import { MultiSearchableSelect } from '@/components/ui/multi-searchable-select';
import { AreaFilter } from '@/components/area-filter';
import { driverOptionsQueryOptions } from '../api/queries';
import { useQuery } from '@tanstack/react-query';
import { joinStatusList, parseStatusList, type DeliveryToolbarFilters } from '../schemas/search';
import { FILTERABLE_POS_ORDER_STATUS, POS_ORDER_STATUS_LABEL } from '../constants';
import { DELIVERY_STATUS_CONFIG } from '../utils';

const CONTROL_CLASS = FILTER_CONTROL_CLASS;
const SELECT_FIELD_CLASS = 'w-full';
// API cho lọc tối đa 50 tài xế mỗi lần
const MAX_DRIVERS = 50;

interface DeliveriesToolbarProps {
  filters: DeliveryToolbarFilters;
  onFiltersChange: (filters: DeliveryToolbarFilters) => void;
}

export function DeliveriesToolbar({ filters, onFiltersChange }: DeliveriesToolbarProps) {
  const driversQuery = useQuery(driverOptionsQueryOptions());
  // Lọc theo tên chạy ở frontend trong SearchableSelect vì danh sách người giao đã tải đủ
  const driverOptions = (driversQuery.data ?? []).map((driver) => ({
    value: String(driver.id),
    label: driver.fullName ?? '--'
  }));

  const statusOptions = Object.entries(DELIVERY_STATUS_CONFIG).map(([status, { label }]) => ({
    value: status,
    label
  }));
  const orderStatusOptions = Object.values(FILTERABLE_POS_ORDER_STATUS).map((status) => ({
    value: status,
    label: POS_ORDER_STATUS_LABEL[status]
  }));
  const selectedStatuses = parseStatusList(filters.status);
  const selectedOrderStatuses = parseStatusList(filters.orderStatus);
  const selectedDrivers = parseStatusList(filters.employeeId);

  const chips: FilterChip[] = [];
  if (selectedStatuses.length > 0) {
    chips.push({
      key: 'status',
      label: 'Trạng thái giao',
      value: selectedStatuses
        .map((status) => statusOptions.find((option) => option.value === status)?.label ?? status)
        .join(', '),
      onRemove: () => onFiltersChange({ ...filters, status: undefined })
    });
  }
  if (selectedOrderStatuses.length > 0) {
    chips.push({
      key: 'orderStatus',
      label: 'TT đơn',
      value: selectedOrderStatuses
        .map(
          (status) => orderStatusOptions.find((option) => option.value === status)?.label ?? status
        )
        .join(', '),
      onRemove: () => onFiltersChange({ ...filters, orderStatus: undefined })
    });
  }
  if (selectedDrivers.length > 0) {
    chips.push({
      key: 'driver',
      label: 'Người giao',
      value: selectedDrivers
        .map((id) => driverOptions.find((driver) => driver.value === id)?.label ?? `#${id}`)
        .join(', '),
      onRemove: () => onFiltersChange({ ...filters, employeeId: undefined })
    });
  }
  if (filters.area?.length) {
    chips.push({
      key: 'area',
      label: 'Khu vực',
      value: filters.area.join(' | '),
      onRemove: () => onFiltersChange({ ...filters, area: undefined })
    });
  }

  const resetMenuFilters = () =>
    onFiltersChange({
      ...filters,
      status: undefined,
      orderStatus: undefined,
      employeeId: undefined,
      area: undefined
    });

  return (
    <FilterBar
      aria-label='Bộ lọc đơn giao hàng'
      chips={chips}
      onClearAll={() => onFiltersChange({})}
      isFiltered={Boolean(filters.search || filters.dateFrom || filters.dateTo) || chips.length > 0}
    >
      <FilterSearch
        aria-label='Tìm kiếm đơn giao hàng'
        placeholder='Tìm mã đơn, tên KH'
        value={filters.search}
        onSearch={(search) => onFiltersChange({ ...filters, search })}
      />

      <DateRangeFilter
        aria-label='Lọc theo khoảng ngày giao'
        placeholder='Chọn khoảng ngày'
        from={filters.dateFrom}
        to={filters.dateTo}
        onChange={(range) =>
          onFiltersChange({ ...filters, dateFrom: range.from, dateTo: range.to })
        }
      />

      <FilterMenu
        activeCount={chips.length}
        onReset={resetMenuFilters}
        contentClassName='w-[min(34rem,calc(100vw-2rem))]'
        bodyClassName='grid grid-cols-1 items-start gap-4 sm:grid-cols-2'
      >
        <FilterField label='Trạng thái giao'>
          <CheckboxFilterList
            options={statusOptions}
            selected={selectedStatuses}
            onChange={(list) => onFiltersChange({ ...filters, status: joinStatusList(list) })}
          />
        </FilterField>
        <FilterField label='Trạng thái đơn'>
          <CheckboxFilterList
            options={orderStatusOptions}
            selected={selectedOrderStatuses}
            onChange={(list) => onFiltersChange({ ...filters, orderStatus: joinStatusList(list) })}
          />
        </FilterField>
        <FilterField label='Người giao & giữ đơn'>
          <MultiSearchableSelect
            aria-label='Lọc theo người  & giữ đơn '
            className={`${CONTROL_CLASS} ${SELECT_FIELD_CLASS}`}
            options={driverOptions}
            value={selectedDrivers}
            onValueChange={(list) =>
              onFiltersChange({ ...filters, employeeId: joinStatusList(list) })
            }
            allLabel='Tất cả Người giao & giữ đơn'
            searchPlaceholder='Tìm tên người giao và giữ đơn...'
            emptyText='Không tìm thấy kết quả'
            maxSelected={MAX_DRIVERS}
          />
        </FilterField>
        <FilterField label='Khu vực'>
          <AreaFilter
            value={filters.area ?? []}
            onChange={(area) =>
              onFiltersChange({ ...filters, area: area.length ? area : undefined })
            }
            className={`${CONTROL_CLASS} ${SELECT_FIELD_CLASS} justify-between gap-2 px-3 font-normal`}
          />
        </FilterField>
      </FilterMenu>
    </FilterBar>
  );
}
