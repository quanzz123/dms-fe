import { useEffect, useMemo, useRef, useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface TimeFieldProps {
  id?: string;
  // Giờ dạng HH:mm, chuỗi rỗng nếu chưa chọn
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  // Bước phút trong danh sách chọn
  minuteStep?: number;
  // Vô hiệu hoá toàn bộ ô chọn giờ
  fieldDisabled?: boolean;
  // Viền đỏ khi giờ đang bị báo lỗi
  invalid?: boolean;
  onBlur?: () => void;
}

export const HOURS = Array.from({ length: 24 }, (_, hour) => pad(hour));

// Ô chọn giờ bằng popover hai cột (giờ, phút), mỗi cột là danh sách cuộn được, cùng kiểu với DateField
export function TimeField({
  id,
  value,
  onChange,
  placeholder = 'Chọn giờ...',
  minuteStep = 5,
  fieldDisabled,
  invalid,
  onBlur
}: TimeFieldProps) {
  const [open, setOpen] = useState(false);
  const [hour = '', minute = ''] = value.split(':');
  const minutes = useMemo(
    () => Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => pad(i * minuteStep)),
    [minuteStep]
  );

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) onBlur?.();
  };

  return (
    // modal: để cuộn bằng con lăn chuột được khi ô nằm trong Sheet/Dialog (Radix khoá cuộn phần tử ngoài)
    <Popover modal open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type='button'
          disabled={fieldDisabled}
          aria-invalid={invalid}
          variant='outline'
          className={cn(
            'w-full justify-start text-left text-[15px] font-normal',
            value ? 'text-foreground' : 'text-muted-foreground',
            invalid && 'border-destructive'
          )}
        >
          <Icons.clock className='mr-2 size-3.5' />
          <span>{value || placeholder}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-2' align='start'>
        <div className='flex gap-2'>
          <TimeColumn
            label='Giờ'
            items={HOURS}
            selected={hour}
            onSelect={(next) => onChange(`${next}:${minute || '00'}`)}
          />
          <TimeColumn
            label='Phút'
            items={minutes}
            selected={minute}
            onSelect={(next) => {
              onChange(`${hour || '00'}:${next}`);
              handleOpenChange(false);
            }}
          />
        </div>
        {value && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='mt-2 w-full'
            onClick={() => {
              onChange('');
              handleOpenChange(false);
            }}
          >
            Xoá giờ
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

interface TimeColumnProps {
  label: string;
  items: string[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
  // Lớp cho danh sách cuộn (mặc định cao tối đa 12rem)
  listClassName?: string;
  // Mục nào không cho chọn (ví dụ giờ đã qua)
  isItemDisabled?: (item: string) => boolean;
}

// Danh sách cuộn được; khi mở sẽ cuộn tới mục đang chọn
export function TimeColumn({
  label,
  items,
  selected,
  onSelect,
  className,
  listClassName,
  isItemDisabled
}: TimeColumnProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Chỉ cuộn danh sách; scrollIntoView sẽ cuộn cả Dialog bên ngoài (làm lệch tiêu đề)
    const item = selectedRef.current;
    const list = item?.parentElement;
    if (item && list)
      list.scrollTop = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
  }, []);

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className='text-muted-foreground px-2 text-xs'>{label}</span>
      <div
        role='listbox'
        aria-label={label}
        className={cn(
          'relative flex max-h-48 flex-col gap-0.5 overflow-y-auto overscroll-contain pr-1',
          listClassName
        )}
      >
        {items.map((item) => (
          <Button
            key={item}
            ref={item === selected ? selectedRef : undefined}
            type='button'
            role='option'
            aria-selected={item === selected}
            size='sm'
            disabled={isItemDisabled?.(item)}
            variant={item === selected ? 'default' : 'ghost'}
            className='w-14 tabular-nums'
            onClick={() => onSelect(item)}
          >
            {item}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function pad(n: number) {
  return String(n).padStart(2, '0');
}
