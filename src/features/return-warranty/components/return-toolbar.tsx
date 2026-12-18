import { DateRangeFilter } from '@/components/date-range-filter';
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
import { SearchableSelect } from '@/components/ui/searchable-select';
import type { ReturnKind, ReturnStatus } from '@/constants';
import { RETURN_KIND_LABEL, RETURN_STATUS_LABEL } from '../constants';

const FIELD_CLASS = `${FILTER_CONTROL_CLASS} w-full`;
const ALL_VALUE = 'ALL';

// Bộ lọc trên giao diện, được map sang params của admin/return-requests ở bảng
export interface ReturnToolbarFilters {
  searchString?: string;
  returnKind?: ReturnKind;
  sendById?: string;
  status?: ReturnStatus;
  dateFrom?: string;
  dateTo?: string;
}

export interface SenderOption {
  id: string;
  name: string;
}

interface ReturnToolbarProps {
  filters: ReturnToolbarFilters;
  onFiltersChange: (filters: ReturnToolbarFilters) => void;
  senderOptions?: SenderOption[];
}

export function ReturnToolbar({
  filters,
  onFiltersChange,
  senderOptions = []
}: ReturnToolbarProps) {
  const senderSelectOptions = senderOptions.map((sender) => ({
    value: sender.id,
    label: sender.name
  }));

  const chips: FilterChip[] = [];
  if (filters.status) {
    chips.push({
      key: 'status',
      label: 'Trạng thái',
      value: RETURN_STATUS_LABEL[filters.status],
      onRemove: () => onFiltersChange({ ...filters, status: undefined })
    });
  }
  if (filters.returnKind) {
    chips.push({
      key: 'kind',
      label: 'Loại',
      value: RETURN_KIND_LABEL[filters.returnKind],
      onRemove: () => onFiltersChange({ ...filters, returnKind: undefined })
    });
  }
  if (filters.sendById) {
    chips.push({
      key: 'sender',
      label: 'Người gửi',
      value:
        senderOptions.find((sender) => sender.id === filters.sendById)?.name ?? filters.sendById,
      onRemove: () => onFiltersChange({ ...filters, sendById: undefined })
    });
  }

  return (
    <FilterBar
      aria-label='Bộ lọc trả hàng'
      chips={chips}
      onClearAll={() => onFiltersChange({})}
      isFiltered={
        Boolean(filters.searchString || filters.dateFrom || filters.dateTo) || chips.length > 0
      }
    >
      <FilterSearch
        aria-label='Tìm kiếm phiếu trả hàng'
        placeholder='Tìm theo mã phiếu, khách hàng'
        value={filters.searchString}
        onSearch={(searchString) => onFiltersChange({ ...filters, searchString })}
      />

      <DateRangeFilter
        aria-label='Lọc theo khoảng ngày tạo'
        placeholder='Ngày tạo'
        from={filters.dateFrom}
        to={filters.dateTo}
        onChange={(range) =>
          onFiltersChange({ ...filters, dateFrom: range.from, dateTo: range.to })
        }
      />

      <FilterMenu
        activeCount={chips.length}
        onReset={() =>
          onFiltersChange({
            searchString: filters.searchString,
            dateFrom: filters.dateFrom,
            dateTo: filters.dateTo
          })
        }
      >
        <FilterField label='Trạng thái'>
          <Select
            value={filters.status ?? ALL_VALUE}
            onValueChange={(value) =>
              onFiltersChange({
                ...filters,
                status: value === ALL_VALUE ? undefined : (value as ReturnStatus)
              })
            }
          >
            <SelectTrigger className={FIELD_CLASS} aria-label='Trạng thái'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Tất cả trạng thái</SelectItem>
              {(Object.keys(RETURN_STATUS_LABEL) as ReturnStatus[]).map((status) => (
                <SelectItem key={status} value={status}>
                  {RETURN_STATUS_LABEL[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label='Loại phiếu'>
          <Select
            value={filters.returnKind ?? ALL_VALUE}
            onValueChange={(value) =>
              onFiltersChange({
                ...filters,
                returnKind: value === ALL_VALUE ? undefined : (value as ReturnKind)
              })
            }
          >
            <SelectTrigger className={FIELD_CLASS} aria-label='Loại'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Tất cả loại phiếu</SelectItem>
              {(Object.keys(RETURN_KIND_LABEL) as ReturnKind[]).map((kind) => (
                <SelectItem key={kind} value={kind}>
                  {RETURN_KIND_LABEL[kind]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label='Người gửi'>
          <SearchableSelect
            aria-label='Người gửi'
            className={FIELD_CLASS}
            options={senderSelectOptions}
            value={filters.sendById}
            onValueChange={(sendById) => onFiltersChange({ ...filters, sendById })}
            allLabel='Tất cả người gửi'
            searchPlaceholder='Tìm tên người gửi...'
            emptyText='Không tìm thấy người gửi'
          />
        </FilterField>
      </FilterMenu>
    </FilterBar>
  );
}
