import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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

export type MultiSearchableSelectOption = {
  value: string;
  label: string;
};

const DEFAULT_VISIBLE_COUNT = 5;
const ITEM_HEIGHT = 32;
const GROUP_PADDING = 8;

const CHECKBOX_CLASS =
  'pointer-events-none data-[state=checked]:border-primary data-[state=checked]:bg-primary dark:data-[state=checked]:bg-primary data-[state=checked]:text-white [&_svg]:text-white!';

type MultiSearchableSelectProps = {
  options: MultiSearchableSelectOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  // Nhãn khi chưa chọn gì
  allLabel?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  // Số mục hiển thị cùng lúc, còn lại cuộn để xem
  visibleCount?: number;
  // Giới hạn số mục được chọn (theo API)
  maxSelected?: number;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
};

// Ô chọn nhiều giá trị trong danh sách đã tải sẵn: tìm theo tên (lọc ở frontend), tích để chọn/bỏ chọn,
// popover giữ mở khi chọn. Chọn một giá trị thì dùng SearchableSelect
export function MultiSearchableSelect({
  options,
  value,
  onValueChange,
  allLabel = 'Tất cả',
  searchPlaceholder = 'Tìm kiếm...',
  emptyText = 'Không tìm thấy dữ liệu phù hợp.',
  visibleCount = DEFAULT_VISIBLE_COUNT,
  maxSelected,
  disabled,
  className,
  'aria-label': ariaLabel
}: MultiSearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const keyword = normalizeSearchText(search);
  const matched = keyword
    ? options.filter((option) => normalizeSearchText(option.label).includes(keyword))
    : options;
  const listMaxHeight = visibleCount * ITEM_HEIGHT + GROUP_PADDING;
  const isMaxReached = maxSelected !== undefined && value.length >= maxSelected;

  const labelOf = (id: string) => options.find((option) => option.value === id)?.label ?? `#${id}`;
  const triggerLabel =
    value.length === 0
      ? allLabel
      : value.length === 1
        ? labelOf(value[0])
        : `${value.length} đã chọn`;

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSearch('');
  };

  const toggle = (id: string) => {
    if (value.includes(id)) onValueChange(value.filter((item) => item !== id));
    else if (!isMaxReached) onValueChange([...value, id]);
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
          <span className={cn('truncate', value.length === 0 && 'text-muted-foreground')}>
            {triggerLabel}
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
              {matched.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={() => toggle(option.value)}
                >
                  <Checkbox checked={value.includes(option.value)} className={CHECKBOX_CLASS} />
                  <span className='truncate'>{option.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          {value.length > 0 && (
            <div className='border-t p-1'>
              {isMaxReached && (
                <p className='text-muted-foreground px-2 py-1 text-xs'>
                  Đã chọn tối đa {maxSelected}
                </p>
              )}
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='w-full'
                onClick={() => onValueChange([])}
              >
                Bỏ chọn tất cả
              </Button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
