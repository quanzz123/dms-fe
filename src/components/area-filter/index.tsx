import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { areasQueryOptions } from './api';

const SEARCH_DEBOUNCE_MS = 300;
const MAX_AREAS = 20;

const CHECKBOX_CLASS =
  'pointer-events-none data-[state=checked]:border-primary data-[state=checked]:bg-primary dark:data-[state=checked]:bg-primary data-[state=checked]:text-white [&_svg]:text-white!';

interface AreaFilterProps {
  // Danh sách tên đầy đủ của khu vực đã chọn (khớp với địa chỉ khách hàng)
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
}

export function AreaFilter({ value, onChange, className }: AreaFilterProps) {
  const [open, setOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const applySearch = useDebouncedCallback((next: string) => {
    setSearch(next.trim());
  }, SEARCH_DEBOUNCE_MS);

  const { data, isFetching } = useQuery({
    ...areasQueryOptions({ search: search || undefined }),
    enabled: open
  });
  const areas = data?.items ?? [];

  // Khu vực đã chọn nhưng không nằm trong kết quả tìm kiếm hiện tại vẫn phải hiện để bỏ chọn được
  const areaNames = new Set(areas.map((area) => area.fullName));
  const hiddenSelected = value.filter((name) => !areaNames.has(name));

  // Chọn nhiều khu vực (tối đa MAX_AREAS): chọn lại ô đang chọn thì bỏ chọn
  const toggle = (name: string) => {
    if (value.includes(name)) {
      onChange(value.filter((item) => item !== name));
    } else if (value.length < MAX_AREAS) {
      onChange([...value, name]);
    }
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setSearchInput('');
      setSearch('');
    }
  };

  const triggerLabel =
    value.length === 0
      ? 'Tất cả khu vực'
      : value.length === 1
        ? value[0]
        : `${value.length} khu vực đã chọn`;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='outline'
          role='combobox'
          aria-expanded={open}
          aria-label='Lọc theo khu vực'
          className={className}
        >
          <span className={`truncate ${value.length === 0 ? 'text-muted-foreground' : ''}`}>
            {triggerLabel}
          </span>
          <Icons.chevronDown className='size-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-80 p-0' align='start'>
        {/* Tìm kiếm chạy ở server nên tắt bộ lọc cục bộ của cmdk */}
        <Command shouldFilter={false}>
          <CommandInput
            placeholder='Tìm quận/huyện, tỉnh/thành...'
            value={searchInput}
            onValueChange={(next) => {
              setSearchInput(next);
              applySearch(next);
            }}
          />
          <CommandList>
            {!isFetching && areas.length === 0 && hiddenSelected.length === 0 && (
              <CommandEmpty>Không tìm thấy khu vực</CommandEmpty>
            )}
            {hiddenSelected.length > 0 && (
              <CommandGroup heading='Đã chọn'>
                {hiddenSelected.map((name) => (
                  <CommandItem key={name} value={name} onSelect={() => toggle(name)}>
                    <Checkbox checked className={CHECKBOX_CLASS} />
                    <span className='truncate'>{name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {areas.length > 0 && (
              <CommandGroup>
                {areas.map((area) => (
                  <CommandItem
                    key={area.districtId}
                    value={area.fullName}
                    onSelect={() => toggle(area.fullName)}
                  >
                    <Checkbox checked={value.includes(area.fullName)} className={CHECKBOX_CLASS} />
                    <span className='truncate'>{area.fullName}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
          {value.length > 0 && (
            <div className='border-t p-1'>
              {value.length >= MAX_AREAS && (
                <p className='text-muted-foreground px-2 py-1 text-xs'>
                  Đã chọn tối đa {MAX_AREAS} khu vực
                </p>
              )}
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='w-full'
                onClick={() => onChange([])}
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
