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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { USER_ROLE } from '@/constants';
import { MISSION_USER_ROLE_LABEL } from '../constants';
import type { MissionToolbarFilters } from '../schemas/search';

const ALL_ROLES = 'all';
const ASSIGNEE_ROLES = [USER_ROLE.SALE, USER_ROLE.DRIVER] as const;

export interface AssigneeOption {
  id: string;
  name: string;
}

export interface StatusOption {
  value: string;
  label: string;
}

interface MissionToolbarProps {
  filters: MissionToolbarFilters;
  onFiltersChange: (filters: MissionToolbarFilters) => void;
  assigneeOptions?: AssigneeOption[];
  // Các trạng thái có thể chọn (mỗi tab một bộ)
  statusOptions: StatusOption[];
}

export function MissionToolbar({
  filters,
  onFiltersChange,
  assigneeOptions = [],
  statusOptions
}: MissionToolbarProps) {
  const assigneeSelectOptions = assigneeOptions.map((option) => ({
    value: option.id,
    label: option.name
  }));
  const assigneeValue = filters.assignee != null ? String(filters.assignee) : undefined;
  const handleAssigneeChange = (value: string | undefined) => {
    onFiltersChange({ ...filters, assignee: value ? Number(value) : undefined });
  };

  // Trạng thái chọn nhiều, lưu trên URL dạng mảng
  const allStatuses = statusOptions.map((option) => option.value);
  const statusLabelOf = (value: string) =>
    statusOptions.find((option) => option.value === value)?.label ?? value;
  // Chỉ tính các giá trị thuộc bộ trạng thái của tab hiện tại
  const selectedStatuses = (filters.status ?? []).filter((value) => allStatuses.includes(value));
  const allStatusesSelected = selectedStatuses.length === allStatuses.length;

  const chips: FilterChip[] = [];
  if (selectedStatuses.length > 0 && !allStatusesSelected) {
    chips.push({
      key: 'status',
      label: 'Trạng thái',
      value: selectedStatuses.map(statusLabelOf).join(', '),
      onRemove: () => onFiltersChange({ ...filters, status: undefined })
    });
  }
  if (filters.assigneeRole) {
    chips.push({
      key: 'assigneeRole',
      label: 'Vai trò',
      value: MISSION_USER_ROLE_LABEL[filters.assigneeRole],
      onRemove: () => onFiltersChange({ ...filters, assigneeRole: undefined })
    });
  }
  if (filters.assignee != null) {
    chips.push({
      key: 'assignee',
      label: 'Người nhận',
      value:
        assigneeOptions.find((option) => option.id === assigneeValue)?.name ?? assigneeValue ?? '',
      onRemove: () => onFiltersChange({ ...filters, assignee: undefined })
    });
  }

  const resetMenuFilters = () =>
    onFiltersChange({
      ...filters,
      status: undefined,
      assignee: undefined,
      assigneeRole: undefined
    });

  return (
    <FilterBar
      aria-label='Bộ lọc nhiệm vụ'
      chips={chips}
      onClearAll={() => onFiltersChange({})}
      isFiltered={Boolean(filters.search || filters.dateFrom || filters.dateTo) || chips.length > 0}
    >
      <FilterSearch
        aria-label='Tìm kiếm nhiệm vụ'
        placeholder='Tìm theo tên nhiệm vụ...'
        value={filters.search}
        onSearch={(search) => onFiltersChange({ ...filters, search })}
      />

      <DateRangeFilter
        aria-label='Lọc theo khoảng ngày'
        placeholder='Chọn khoảng ngày'
        from={filters.dateFrom}
        to={filters.dateTo}
        onChange={(range) =>
          onFiltersChange({ ...filters, dateFrom: range.from, dateTo: range.to })
        }
      />

      <FilterMenu activeCount={chips.length} onReset={resetMenuFilters}>
        <FilterField label='Trạng thái'>
          <CheckboxFilterList
            options={statusOptions}
            selected={selectedStatuses}
            onChange={(values) =>
              onFiltersChange({
                ...filters,
                status: values.length > 0 ? toStatusFilter(values) : undefined
              })
            }
          />
        </FilterField>
        <FilterField label='Vai trò người nhận'>
          <Select
            value={filters.assigneeRole ?? ALL_ROLES}
            onValueChange={(value) =>
              onFiltersChange({
                ...filters,
                assigneeRole: ASSIGNEE_ROLES.find((role) => role === value)
              })
            }
          >
            <SelectTrigger
              className={`${FILTER_CONTROL_CLASS} w-full`}
              aria-label='Lọc theo vai trò người nhận'
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_ROLES}>Tất cả vai trò</SelectItem>
              {ASSIGNEE_ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {MISSION_USER_ROLE_LABEL[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>
        <FilterField label='Người nhận'>
          <SearchableSelect
            aria-label='Lọc theo người nhận'
            className={`${FILTER_CONTROL_CLASS} w-full`}
            options={assigneeSelectOptions}
            value={assigneeValue}
            onValueChange={handleAssigneeChange}
            allLabel='Tất cả người nhận'
            searchPlaceholder='Tìm tên người nhận...'
            emptyText='Không tìm thấy người nhận'
          />
        </FilterField>
      </FilterMenu>
    </FilterBar>
  );
}

// Giá trị trạng thái đã được giới hạn theo statusOptions của tab, schema URL kiểm tra lại khi đọc
function toStatusFilter(values: string[]) {
  return values as NonNullable<MissionToolbarFilters['status']>;
}
