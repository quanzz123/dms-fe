import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { normalizeSearchText } from '@/shared/utils/string';

export type SearchableSelectOption = {
  value: string;
  label: string;
};

const ALL_VALUE = '__all__';
const DEFAULT_VISIBLE_COUNT = 5;
const ITEM_HEIGHT = 32;
const GROUP_PADDING = 8;

type SearchableSelectProps = {
  options: SearchableSelectOption[];
  value?: string;
  // Truyền `undefined` khi chọn "tất cả" (bỏ lọc)
  onValueChange: (value: string | undefined) => void;
  // Có truyền thì hiện mục đầu danh sách để bỏ chọn, đồng thời là nhãn khi chưa chọn gì
  allLabel?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  // Số mục hiển thị cùng lúc, còn lại cuộn để xem
  visibleCount?: number;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
};

// Ô chọn một giá trị trong danh sách đã tải sẵn: có tìm kiếm theo tên (lọc ở frontend),
// mặc định hiện 5 mục, còn lại cuộn để xem. Danh sách lấy theo server thì dùng AsyncPaginatedSelect
export function SearchableSelect({
  options,
  value,
  onValueChange,
  allLabel,
  placeholder = 'Chọn...',
  searchPlaceholder = 'Tìm kiếm...',
  emptyText = 'Không tìm thấy dữ liệu phù hợp.',
  visibleCount = DEFAULT_VISIBLE_COUNT,
  disabled,
  className,
  'aria-label': ariaLabel
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const keyword = normalizeSearchText(search);
  const matched = keyword
    ? options.filter((option) => normalizeSearchText(option.label).includes(keyword))
    : options;
  // Chiều cao danh sách vừa đủ `visibleCount` mục (mỗi mục 32px, group padding 8px), còn lại cuộn
  const listMaxHeight = (visibleCount + (allLabel ? 1 : 0)) * ITEM_HEIGHT + GROUP_PADDING;
  const selected = options.find((option) => option.value === value);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSearch('');
  };

  const handleSelect = (next: string | undefined) => {
    onValueChange(next);
    handleOpenChange(false);
  };

  // modal: để cuộn danh sách bằng con lăn chuột được khi ô nằm trong Dialog
  return (
    <Popover modal open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='outline'
          role='combobox'
          aria-expanded={open}
          aria-label={ariaLabel}
          disabled={disabled}
          className={cn('justify-between font-normal', className)}
        >
          <span className={cn('truncate', !selected && 'text-muted-foreground')}>
            {selected?.label ?? allLabel ?? placeholder}
          </span>
          <Icons.chevronDown className='size-4 shrink-0 opacity-50' aria-hidden='true' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-64 p-0' align='start'>
        <Command shouldFilter={false}>
          <CommandInput placeholder={searchPlaceholder} value={search} onValueChange={setSearch} />
          <CommandList style={{ maxHeight: listMaxHeight }}>
            {matched.length === 0 && (
              <div className='text-muted-foreground py-6 text-center text-sm'>{emptyText}</div>
            )}
            <CommandGroup>
              {allLabel && !(keyword && matched.length === 0) && (
                <CommandItem
                  value={ALL_VALUE}
                  className='justify-between'
                  onSelect={() => handleSelect(undefined)}
                >
                  <span className='truncate'>{allLabel}</span>
                  {!selected && <Icons.check className='size-4 shrink-0' aria-hidden='true' />}
                </CommandItem>
              )}
              {matched.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  className='justify-between'
                  onSelect={() => handleSelect(option.value)}
                >
                  <span className='truncate'>{option.label}</span>
                  {option.value === value && (
                    <Icons.check className='size-4 shrink-0' aria-hidden='true' />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
