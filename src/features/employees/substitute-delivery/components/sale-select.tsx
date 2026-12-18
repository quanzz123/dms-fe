import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { matchesNamePrefix } from '@/shared/utils';
import type { DelegationUser } from '../api/types';

interface SaleSelectProps {
  value?: number;
  onChange: (value: number) => void;
  // Danh sách sale được phép chọn (đã lọc ở nơi dùng)
  options: DelegationUser[];
  placeholder: string;
  // Chữ thêm sau tên người đã chọn trên ô (ví dụ "4 tuyến • 36 khách"); danh sách vẫn chỉ hiện tên
  selectedSuffix?: string;
  disabled?: boolean;
  className?: string;
}

// Ô chọn sale có tìm kiếm theo tên
export function SaleSelect({
  value,
  onChange,
  options,
  placeholder,
  selectedSuffix,
  disabled,
  className
}: SaleSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selected = options.find((sale) => sale.id === value);
  const filteredOptions = options.filter((sale) => matchesNamePrefix(sale.fullName, search));

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSearch('');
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
          disabled={disabled}
          className={cn('w-full justify-between gap-2 px-3 font-normal', className)}
        >
          <span className={cn('truncate', !selected && 'text-muted-foreground')}>
            {selected
              ? [selected.fullName, selectedSuffix].filter(Boolean).join(' • ')
              : placeholder}
          </span>
          <Icons.chevronDown className='size-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      {/* Popover nằm ngoài DialogContent nên cuộn chuột bị Dialog chặn; chặn lan sự kiện wheel để cuộn được danh sách */}
      <PopoverContent
        className='w-(--radix-popover-trigger-width) p-0'
        align='start'
        onWheel={(e) => e.stopPropagation()}
      >
        <Command shouldFilter={false}>
          <CommandInput placeholder='Tìm tên sale...' value={search} onValueChange={setSearch} />
          <CommandList>
            <CommandEmpty>Không tìm thấy sale</CommandEmpty>
            {filteredOptions.map((sale) => (
              <CommandItem
                key={sale.id}
                value={sale.fullName}
                onSelect={() => {
                  onChange(sale.id);
                  handleOpenChange(false);
                }}
              >
                <span className='flex-1 truncate'>{sale.fullName}</span>
                {sale.id === value && <Icons.check className='size-4' />}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
