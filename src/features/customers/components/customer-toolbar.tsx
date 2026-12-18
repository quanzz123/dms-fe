import { useQuery } from '@tanstack/react-query';
import {
  FILTER_CONTROL_CLASS,
  FilterBar,
  FilterField,
  FilterMenu,
  FilterSearch,
  type FilterChip
} from '@/components/filter-bar';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { MultiSearchableSelect } from '@/components/ui/multi-searchable-select';
import { committedGroupOptionsQueryOptions, saleOptionsQueryOptions } from '../api/queries';
import { MAX_COMMITTED_GROUP_FILTER } from '../constants';
import { AreaFilter } from '@/components/area-filter';

export type CustomerToolbarFilters = {
  search?: string;
  saleUserId?: number;
  area?: string[];
  committedGroupId?: number[];
};

interface CustomerToolbarProps {
  filters: CustomerToolbarFilters;
  onFiltersChange: (filters: CustomerToolbarFilters) => void;
}

export function CustomerToolbar({ filters, onFiltersChange }: CustomerToolbarProps) {
  const { data: saleOptions = [] } = useQuery(saleOptionsQueryOptions());

  const { data: committedGroups } = useQuery(committedGroupOptionsQueryOptions());

  const saleSelectOptions = saleOptions.map((sale) => ({
    value: String(sale.id),
    label: sale.fullName
  }));

  const groupSelectOptions = (committedGroups?.items ?? []).map((group) => ({
    value: String(group.posGroupId),
    label: group.name
  }));

  const chips: FilterChip[] = [];
  if (filters.area?.length) {
    chips.push({
      key: 'area',
      label: 'Khu vực',
      value: filters.area.join(' | '),
      onRemove: () => onFiltersChange({ ...filters, area: undefined })
    });
  }
  if (filters.saleUserId) {
    chips.push({
      key: 'sale',
      label: 'Sale',
      value:
        saleOptions.find((sale) => sale.id === filters.saleUserId)?.fullName ??
        `#${filters.saleUserId}`,
      onRemove: () => onFiltersChange({ ...filters, saleUserId: undefined })
    });
  }

  if (filters.committedGroupId?.length) {
    chips.push({
      key: 'committed-group',
      label: 'Nhóm cam kết',
      value: filters.committedGroupId
        .map(
          (id) =>
            committedGroups?.items.find((group) => group.posGroupId === id)?.name ?? `#${id}`
        )
        .join(' | '),
      onRemove: () => onFiltersChange({ ...filters, committedGroupId: undefined })
    });
  }

  const resetMenuFilters = () =>
    onFiltersChange({
      ...filters,
      saleUserId: undefined,
      area: undefined,
      committedGroupId: undefined
    });

  return (
    <FilterBar
      aria-label='Bộ lọc khách hàng'
      chips={chips}
      onClearAll={() =>
        onFiltersChange({
          search: undefined,
          saleUserId: undefined,
          area: undefined,
          committedGroupId: undefined
        })
      }
      isFiltered={Boolean(filters.search) || chips.length > 0}
    >
      <FilterSearch
        aria-label='Tìm kiếm khách hàng'
        placeholder='Tên, mã KH, SĐT...'
        value={filters.search}
        onSearch={(search) => onFiltersChange({ ...filters, search })}
      />

      <FilterMenu activeCount={chips.length} onReset={resetMenuFilters}>
        <FilterField label='Khu vực'>
          <AreaFilter
            value={filters.area ?? []}
            onChange={(area) =>
              onFiltersChange({ ...filters, area: area.length ? area : undefined })
            }
            className={`${FILTER_CONTROL_CLASS} w-full justify-between gap-2 px-3 font-normal`}
          />
        </FilterField>
        <FilterField label='Nhân viên sale'>
          <SearchableSelect
            aria-label='Lọc theo nhân viên sale'
            className={`${FILTER_CONTROL_CLASS} w-full`}
            options={saleSelectOptions}
            value={filters.saleUserId ? String(filters.saleUserId) : undefined}
            onValueChange={(value) =>
              onFiltersChange({
                ...filters,
                saleUserId: value === undefined ? undefined : Number(value)
              })
            }
            allLabel='Tất cả Sale'
            searchPlaceholder='Tìm tên nhân viên sale...'
            emptyText='Không tìm thấy nhân viên sale'
          />
        </FilterField>
        <FilterField label='Nhóm cam kết'>
          <MultiSearchableSelect
            aria-label='Lọc theo nhóm cam kết'
            className={`${FILTER_CONTROL_CLASS} w-full`}
            options={groupSelectOptions}
            value={(filters.committedGroupId ?? []).map(String)}
            onValueChange={(value) =>
              onFiltersChange({
                ...filters,
                committedGroupId: value.length ? value.map(Number) : undefined
              })
            }
            maxSelected={MAX_COMMITTED_GROUP_FILTER}
            allLabel='Tất cả nhóm'
            searchPlaceholder='Tìm nhóm cam kết...'
            emptyText='Không tìm thấy nhóm cam kết'
          />
        </FilterField>
      </FilterMenu>
    </FilterBar>
  );
}
