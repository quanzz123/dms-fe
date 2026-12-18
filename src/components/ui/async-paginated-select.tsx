import { useEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Icons } from '@/components/icons';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';

export type AsyncSelectOption = {
  value: string | number;
  label: string;
  description?: string;
};

type PageResult = {
  items: AsyncSelectOption[];
  total: number;
};

type AsyncPaginatedSelectProps = {
  value?: string | number | Array<string | number>;
  onValueChange: (value: string | number | Array<string | number>) => void;
  queryKey: readonly unknown[];
  fetchPage: (params: {
    searchString?: string;
    offset: number;
    limit: number;
  }) => Promise<PageResult>;
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  pageSize?: number;
  multiple?: boolean;
  selectedText?: string;
};

export function AsyncPaginatedSelect({
  value,
  onValueChange,
  queryKey,
  fetchPage,
  placeholder,
  searchPlaceholder = 'Tìm kiếm...',
  emptyText = 'Không tìm thấy dữ liệu phù hợp.',
  disabled,
  className,
  pageSize = 20,
  multiple,
  selectedText
}: AsyncPaginatedSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const debouncedSearch = useDebounce(searchValue.trim(), 300);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const query = useInfiniteQuery({
    queryKey: [...queryKey, debouncedSearch, pageSize],
    initialPageParam: 0,
    enabled: open || value !== undefined,
    queryFn: ({ pageParam }) =>
      fetchPage({
        searchString: debouncedSearch || undefined,
        offset: pageParam * pageSize,
        limit: pageSize
      }),
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.reduce((total, page) => total + page.items.length, 0);
      return loaded < lastPage.total ? pages.length : undefined;
    }
  });

  const options = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data]
  );
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];
  const selected = !multiple ? options.find((option) => option.value === value) : undefined;
  const triggerText = multiple
    ? selectedText || (selectedValues.length ? `${selectedValues.length} mục đã chọn` : placeholder)
    : selected?.label || placeholder;

  useEffect(() => {
    if (!open || !sentinelRef.current || !query.hasNextPage || query.isFetchingNextPage) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) query.fetchNextPage();
    });
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [open, query]);

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setSearchValue('');
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='outline'
          role='combobox'
          aria-expanded={open}
          aria-controls='async-paginated-select-list'
          disabled={disabled}
          className={cn('w-full justify-between px-3 font-normal', className)}
        >
          <span className='truncate text-left'>{triggerText}</span>
          <Icons.chevronsUpDown className='text-muted-foreground ml-2 size-4 shrink-0' />
        </Button>
      </PopoverTrigger>
      <PopoverContent align='start' className='w-[var(--radix-popover-trigger-width)] p-0'>
        <Command shouldFilter={false}>
          <CommandInput
            value={searchValue}
            onValueChange={setSearchValue}
            placeholder={searchPlaceholder}
          />
          <CommandList id='async-paginated-select-list'>
            {query.isPending ? (
              <LoadingRow />
            ) : query.isError ? (
              <div className='space-y-3 p-4 text-center'>
                <p className='text-destructive text-sm'>Không thể tải dữ liệu.</p>
                <Button type='button' variant='outline' size='sm' onClick={() => query.refetch()}>
                  Thử lại
                </Button>
              </div>
            ) : options.length === 0 ? (
              <CommandEmpty>{emptyText}</CommandEmpty>
            ) : (
              <>
                {options.map((option) => (
                  <CommandItem
                    key={String(option.value)}
                    value={String(option.value)}
                    onSelect={() => {
                      if (multiple) {
                        onValueChange(
                          selectedValues.includes(option.value)
                            ? selectedValues.filter((item) => item !== option.value)
                            : [...selectedValues, option.value]
                        );
                        return;
                      }
                      onValueChange(option.value);
                      setOpen(false);
                    }}
                    className='py-2.5'
                  >
                    <div className='min-w-0 flex-1'>
                      <p className='truncate font-medium'>{option.label}</p>
                      {option.description && (
                        <p className='text-muted-foreground truncate text-xs'>
                          {option.description}
                        </p>
                      )}
                    </div>
                    {selectedValues.includes(option.value) && (
                      <Icons.check className='text-primary size-4' />
                    )}
                  </CommandItem>
                ))}
                <div ref={sentinelRef} className='h-1' />
                {query.isFetchingNextPage && <LoadingRow />}
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function LoadingRow() {
  return (
    <div className='text-muted-foreground flex items-center justify-center gap-2 py-6 text-sm'>
      <Icons.spinner className='size-4 animate-spin' /> Đang tải...
    </div>
  );
}
