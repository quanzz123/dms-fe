import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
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
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { staffOptionsQueryOptions } from '../api/queries';
import {
  PUSH_STATUS_LABEL,
  SYSTEM_LOG_MAX_DAYS,
  SYSTEM_TYPE_GROUPS,
  SYSTEM_TYPE_LABEL,
  type PushStatus,
  type SystemNotificationType
} from '../constants';
import { DateRangeFilter } from '@/components/date-range-filter';

const ALL = 'all';
const FIELD_CLASS = `${FILTER_CONTROL_CLASS} w-full`;
const READ_LABEL = { read: 'Đã đọc', unread: 'Chưa đọc' } as const;

export interface SystemLogToolbarFilters {
  search?: string;
  type?: SystemNotificationType;
  pushStatus?: PushStatus;
  userId?: number;
  read?: boolean;
  from?: string;
  to?: string;
}

interface SystemLogToolbarProps {
  filters: SystemLogToolbarFilters;
  // Khoảng ngày đang áp (mặc định 30 ngày khi URL chưa có)
  range: { from: string; to: string };
  onChange: (filters: SystemLogToolbarFilters) => void;
}

export function SystemLogToolbar({ filters, range, onChange }: SystemLogToolbarProps) {
  const staffQuery = useQuery(staffOptionsQueryOptions());
  const userOptions = useMemo(
    () =>
      [...(staffQuery.data?.sales ?? []), ...(staffQuery.data?.drivers ?? [])].map((user) => ({
        value: String(user.id),
        label: user.fullName
      })),
    [staffQuery.data]
  );

  const chips: FilterChip[] = [];
  if (filters.type) {
    chips.push({
      key: 'type',
      label: 'Loại',
      value: SYSTEM_TYPE_LABEL[filters.type],
      onRemove: () => onChange({ ...filters, type: undefined })
    });
  }
  if (filters.userId) {
    chips.push({
      key: 'user',
      label: 'Người nhận',
      value:
        userOptions.find((option) => option.value === String(filters.userId))?.label ??
        `#${filters.userId}`,
      onRemove: () => onChange({ ...filters, userId: undefined })
    });
  }
  if (filters.pushStatus) {
    chips.push({
      key: 'push',
      label: 'Báo về điện thoại',
      value: PUSH_STATUS_LABEL[filters.pushStatus],
      onRemove: () => onChange({ ...filters, pushStatus: undefined })
    });
  }
  if (filters.read !== undefined) {
    chips.push({
      key: 'read',
      label: 'Đọc',
      value: filters.read ? READ_LABEL.read : READ_LABEL.unread,
      onRemove: () => onChange({ ...filters, read: undefined })
    });
  }

  return (
    <FilterBar
      aria-label='Bộ lọc nhật ký hệ thống'
      chips={chips}
      onClearAll={() => onChange({})}
      // Khoảng ngày mặc định (30 ngày gần nhất) không tính là đang lọc
      isFiltered={Boolean(filters.search || filters.from) || chips.length > 0}
    >
      <FilterSearch
        aria-label='Tìm thông báo hệ thống'
        placeholder='Tìm theo tiêu đề'
        value={filters.search}
        onSearch={(search) => onChange({ ...filters, search })}
      />

      <DateRangeFilter
        aria-label='Lọc theo ngày'
        from={range.from}
        to={range.to}
        maxDays={SYSTEM_LOG_MAX_DAYS}
        // Bỏ chọn thì về 30 ngày mặc định, nên chỉ cho bỏ khi đang chọn khoảng khác
        clearable={filters.from !== undefined}
        onChange={(next) => onChange({ ...filters, ...next })}
      />

      <FilterMenu
        activeCount={chips.length}
        onReset={() => onChange({ search: filters.search, from: filters.from, to: filters.to })}
      >
        <FilterField label='Loại thông báo'>
          <Select
            value={filters.type ?? ALL}
            onValueChange={(value) =>
              onChange({
                ...filters,
                type: value === ALL ? undefined : (value as SystemNotificationType)
              })
            }
          >
            <SelectTrigger className={FIELD_CLASS} aria-label='Loại thông báo'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='max-h-80'>
              <SelectItem value={ALL}>Tất cả loại</SelectItem>
              {SYSTEM_TYPE_GROUPS.map((group) => (
                <SelectGroup key={group.label}>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.types.map((type) => (
                    <SelectItem key={type} value={type}>
                      {SYSTEM_TYPE_LABEL[type]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label='Người nhận'>
          <SearchableSelect
            aria-label='Người nhận'
            className={FIELD_CLASS}
            options={userOptions}
            value={filters.userId ? String(filters.userId) : undefined}
            onValueChange={(value) =>
              onChange({ ...filters, userId: value ? Number(value) : undefined })
            }
            allLabel='Tất cả nhân viên'
            searchPlaceholder='Tìm tên nhân viên...'
            emptyText='Không tìm thấy nhân viên'
          />
        </FilterField>

        <div className='grid grid-cols-2 gap-3'>
          <FilterField label='Báo về điện thoại'>
            <Select
              value={filters.pushStatus ?? ALL}
              onValueChange={(value) =>
                onChange({
                  ...filters,
                  pushStatus: value === ALL ? undefined : (value as PushStatus)
                })
              }
            >
              <SelectTrigger className={FIELD_CLASS} aria-label='Trạng thái báo về điện thoại'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Tất cả</SelectItem>
                {(Object.keys(PUSH_STATUS_LABEL) as PushStatus[]).map((status) => (
                  <SelectItem key={status} value={status}>
                    {PUSH_STATUS_LABEL[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label='Đã đọc'>
            <Select
              value={filters.read === undefined ? ALL : filters.read ? 'read' : 'unread'}
              onValueChange={(value) =>
                onChange({ ...filters, read: value === ALL ? undefined : value === 'read' })
              }
            >
              <SelectTrigger className={FIELD_CLASS} aria-label='Đã đọc'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Tất cả</SelectItem>
                <SelectItem value='read'>{READ_LABEL.read}</SelectItem>
                <SelectItem value='unread'>{READ_LABEL.unread}</SelectItem>
              </SelectContent>
            </Select>
          </FilterField>
        </div>
      </FilterMenu>
    </FilterBar>
  );
}
