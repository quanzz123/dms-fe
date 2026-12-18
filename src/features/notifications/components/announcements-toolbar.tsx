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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  ANNOUNCEMENT_STATUS,
  ANNOUNCEMENT_STATUS_LABEL,
  AUDIENCE_LABEL,
  type AnnouncementAudience,
  type AnnouncementStatus
} from '../constants';
import { formatDate } from '@/shared/utils';
import { DateRangeFilter } from '@/components/date-range-filter';

const ALL = 'all';
// "Tất cả đối tượng" = không lọc (không truyền audience). Khác giá trị audience 'all' ("Tất cả nhân viên")
const ANY_AUDIENCE = 'any';
const AUDIENCE_FILTER_OPTIONS = Object.keys(AUDIENCE_LABEL) as AnnouncementAudience[];
const FIELD_CLASS = `${FILTER_CONTROL_CLASS} w-full`;

export interface AnnouncementToolbarFilters {
  search?: string;
  status?: AnnouncementStatus;
  audience?: AnnouncementAudience;
  from?: string;
  to?: string;
}

interface AnnouncementsToolbarProps {
  filters: AnnouncementToolbarFilters;
  onChange: (filters: AnnouncementToolbarFilters) => void;
  // Số thông báo theo trạng thái (từ summary) để ghi cạnh nút lọc
  counts?: Record<AnnouncementStatus, number>;
}

const STATUS_ORDER: AnnouncementStatus[] = [
  ANNOUNCEMENT_STATUS.DRAFT,
  ANNOUNCEMENT_STATUS.SCHEDULED,
  ANNOUNCEMENT_STATUS.SENT
];

export function AnnouncementsToolbar({ filters, onChange, counts }: AnnouncementsToolbarProps) {
  const chips: FilterChip[] = [];
  if (filters.audience) {
    chips.push({
      key: 'audience',
      label: 'Đối tượng',
      value: AUDIENCE_LABEL[filters.audience],
      onRemove: () => onChange({ ...filters, audience: undefined })
    });
  }
  if (filters.from && filters.to) {
    chips.push({
      key: 'date',
      label: 'Ngày tạo',
      value: `${formatDate(filters.from)} - ${formatDate(filters.to)}`,
      onRemove: () => onChange({ ...filters, from: undefined, to: undefined })
    });
  }

  return (
    <FilterBar
      aria-label='Bộ lọc thông báo nội bộ'
      chips={chips}
      onClearAll={() => onChange({})}
      isFiltered={Boolean(filters.search || filters.status) || chips.length > 0}
    >
      <FilterSearch
        aria-label='Tìm thông báo'
        placeholder='Tìm theo tiêu đề'
        // Hẹp hơn mặc định để nút "Soạn thông báo" vẫn cùng hàng với nhóm trạng thái
        className='sm:w-64'
        value={filters.search}
        onSearch={(search) => onChange({ ...filters, search })}
      />

      <ToggleGroup
        type='single'
        variant='outline'
        aria-label='Trạng thái'
        value={filters.status ?? ALL}
        onValueChange={(value) => {
          // Bấm lại nút đang chọn thì Radix trả '' — giữ nguyên lựa chọn
          if (!value) return;
          onChange({
            ...filters,
            status: value === ALL ? undefined : (value as AnnouncementStatus)
          });
        }}
        className='bg-card h-10'
      >
        <ToggleGroupItem value={ALL} className='h-10 flex-none px-4 text-[15px]'>
          Tất cả
        </ToggleGroupItem>
        {STATUS_ORDER.map((status) => (
          <ToggleGroupItem
            key={status}
            value={status}
            className='h-10 flex-none gap-1.5 px-4 text-[15px]'
          >
            {ANNOUNCEMENT_STATUS_LABEL[status]}
            {counts && <span className='text-muted-foreground tabular-nums'>{counts[status]}</span>}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <DateRangeFilter
        aria-label='Lọc theo ngày tạo'
        placeholder='Ngày tạo'
        from={filters.from}
        to={filters.to}
        onChange={(range) => onChange({ ...filters, ...range })}
      />

      <FilterMenu
        activeCount={filters.audience ? 1 : 0}
        onReset={() => onChange({ ...filters, audience: undefined })}
      >
        <FilterField label='Đối tượng nhận'>
          <Select
            value={filters.audience ?? ANY_AUDIENCE}
            onValueChange={(value) =>
              onChange({
                ...filters,
                audience: value === ANY_AUDIENCE ? undefined : (value as AnnouncementAudience)
              })
            }
          >
            <SelectTrigger className={FIELD_CLASS} aria-label='Đối tượng nhận'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY_AUDIENCE}>Tất cả đối tượng</SelectItem>
              {AUDIENCE_FILTER_OPTIONS.map((audience) => (
                <SelectItem key={audience} value={audience}>
                  {AUDIENCE_LABEL[audience]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>
      </FilterMenu>
    </FilterBar>
  );
}
