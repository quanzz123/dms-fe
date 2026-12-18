import { useEffect, useState, type ReactNode } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { cn } from '@/lib/utils';
import { usePageAction } from './layout/page-action';

// Thanh lọc dùng chung cho các trang danh sách: một hàng gọn, không đóng khung
//   [ô tìm kiếm] [kỳ / khoảng ngày] [Bộ lọc (n)] [✕ Xoá lọc] ……… [nút hành động]
//   [chip bộ lọc đang bật ✕]   ← chỉ hiện khi có bộ lọc trong popover
// Các bộ lọc phụ nằm trong popover "Bộ lọc"; bộ lọc đang bật hiện thành chip để thấy và bỏ nhanh.
// "Xoá lọc" đưa mọi bộ lọc (từ khoá, ngày, bộ lọc phụ) về như lúc mở trang; hiện khi `isFiltered`.

export const FILTER_CONTROL_CLASS = 'h-10 text-[15px] md:text-[15px]';
const SEARCH_DEBOUNCE_MS = 400;

export function FilterBar({
  children,
  actions,
  chips,
  onClearAll,
  isFiltered,
  className,
  ...props
}: {
  children: ReactNode;
  // Nút hành động, nằm sát phải
  actions?: ReactNode;
  chips?: FilterChip[];
  // Về bộ lọc ban đầu của trang
  onClearAll?: () => void;
  // Có bộ lọc nào khác ban đầu không (từ khoá, ngày, bộ lọc phụ); bỏ trống thì xét theo chip
  isFiltered?: boolean;
  className?: string;
  'aria-label'?: string;
}) {
  // Nút của trang (Tạo…, Xuất…) đứng cuối hàng, sau các nút riêng của thanh lọc
  const pageAction = usePageAction();
  return (
    <div className={cn('space-y-2', className)}>
      <div role='toolbar' className='flex flex-wrap items-center gap-2' {...props}>
        {children}
        {onClearAll && (isFiltered ?? (chips?.length ?? 0) > 0) && (
          <Button
            type='button'
            variant='ghost'
            className={cn(FILTER_CONTROL_CLASS, 'text-muted-foreground gap-1.5 px-3 font-normal')}
            onClick={onClearAll}
          >
            <Icons.close className='size-4' aria-hidden='true' />
            Xoá lọc
          </Button>
        )}
        {(actions || pageAction) && (
          <>

            <div className='hidden md:block md:flex-1' aria-hidden='true' />
            {actions}
            {pageAction}
          </>
        )}
      </div>
      {chips && <FilterChips chips={chips} />}
    </div>
  );
}

// Ô tìm kiếm: giữ chữ đang gõ ở local, áp dụng sau khi ngừng gõ; có nút xoá nhanh
export function FilterSearch({
  value,
  onSearch,
  placeholder,
  className,
  'aria-label': ariaLabel
}: {
  value?: string;
  onSearch: (value: string | undefined) => void;
  placeholder: string;
  className?: string;
  'aria-label': string;
}) {
  const [input, setInput] = useState(value ?? '');
  // Chỉ đồng bộ khi giá trị đổi từ bên ngoài (xoá lọc, back/forward); không ghi đè lúc đang gõ
  useEffect(() => {
    setInput((current) =>
      (current.trim() || undefined) === (value || undefined) ? current : (value ?? '')
    );
  }, [value]);

  const apply = useDebouncedCallback(
    (next: string) => onSearch(next.trim() || undefined),
    SEARCH_DEBOUNCE_MS
  );

  return (
    <div className={cn('relative w-full sm:w-80', className)}>
      <Icons.search
        className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
        aria-hidden='true'
      />
      <Input
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          apply(event.target.value);
        }}
        className={cn(FILTER_CONTROL_CLASS, 'bg-card pr-9 pl-9')}
      />
      {input && (
        <button
          type='button'
          aria-label='Xoá từ khoá'
          className='text-muted-foreground hover:text-foreground absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full'
          onClick={() => {
            setInput('');
            apply('');
          }}
        >
          <Icons.close className='size-4' aria-hidden='true' />
        </button>
      )}
    </div>
  );
}

// Nút "Bộ lọc" mở popover chứa các bộ lọc phụ, có số bộ lọc đang bật
export function FilterMenu({
  activeCount,
  onReset,
  children,
  contentClassName = 'w-80',
  bodyClassName = 'space-y-4'
}: {
  activeCount: number;
  onReset: () => void;
  children: ReactNode;
  // Độ rộng popover (mặc định w-80)
  contentClassName?: string;
  // Cách xếp các bộ lọc bên trong (mặc định xếp dọc; truyền `grid ...` để chia cột)
  bodyClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          className={cn(
            FILTER_CONTROL_CLASS,
            'bg-card gap-2 font-normal',
            activeCount > 0 && 'border-primary/40 text-primary hover:text-primary'
          )}
        >
          <Icons.filter className='size-4' aria-hidden='true' />
          Bộ lọc
          {activeCount > 0 && (
            <span className='bg-primary text-primary-foreground flex size-5 items-center justify-center rounded-full text-xs font-semibold tabular-nums'>
              {activeCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align='start' className={cn('p-0', contentClassName)}>
        <div className={cn('p-4', bodyClassName)}>{children}</div>
        <div className='flex items-center justify-between border-t px-4 py-3'>
          <Button variant='ghost' size='sm' disabled={activeCount === 0} onClick={onReset}>
            Xoá bộ lọc
          </Button>
          <Button size='sm' onClick={() => setOpen(false)}>
            Xong
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Một bộ lọc trong popover: nhãn ở trên, ô chọn rộng hết popover
export function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className='space-y-1.5'>
      <div className='text-sm font-medium'>{label}</div>
      {children}
    </div>
  );
}

export type FilterChip = {
  key: string;
  // Tên bộ lọc, ví dụ "Trạng thái"
  label: string;
  // Giá trị đang chọn, ví dụ "Hoạt động"
  value: string;
  onRemove: () => void;
};

export function FilterChips({ chips }: { chips: FilterChip[] }) {
  if (chips.length === 0) return null;
  return (
    <div className='flex flex-wrap items-center gap-2'>
      {chips.map((chip) => (
        <span
          key={chip.key}
          className='bg-primary/10 text-primary inline-flex h-8 items-center gap-1 rounded-full pr-1 pl-3 text-sm'
        >
          <span className='text-primary/70'>{chip.label}:</span>
          <span className='max-w-56 truncate font-medium'>{chip.value}</span>
          <button
            type='button'
            aria-label={`Bỏ lọc ${chip.label}`}
            className='hover:bg-primary/15 flex size-6 items-center justify-center rounded-full'
            onClick={chip.onRemove}
          >
            <Icons.close className='size-3.5' aria-hidden='true' />
          </button>
        </span>
      ))}
    </div>
  );
}
