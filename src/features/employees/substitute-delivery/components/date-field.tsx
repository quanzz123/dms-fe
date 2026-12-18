import { useState } from 'react';
import type { Matcher } from 'react-day-picker';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DateFieldProps {
  id?: string;
  value?: Date;
  onChange: (value?: Date) => void;
  placeholder?: string;
  // Ngày bị vô hiệu hoá trên lịch (ví dụ ngoài khoảng cho phép)
  disabled?: Matcher;
  // Vô hiệu hoá toàn bộ ô chọn ngày
  fieldDisabled?: boolean;
  // Viền đỏ khi ngày đang bị báo lỗi
  invalid?: boolean;
}

// Ô chọn ngày bằng lịch popover, cùng kiểu với bộ lọc ngày ở toolbar tuyến sale
export function DateField({
  id,
  value,
  onChange,
  placeholder = 'Chọn ngày...',
  disabled,
  fieldDisabled,
  invalid
}: DateFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type='button'
          disabled={fieldDisabled}
          aria-invalid={invalid}
          variant='outline'
          className={cn(
            'w-full justify-start text-left font-normal',
            value ? 'text-foreground' : 'text-muted-foreground',
            invalid && 'border-destructive'
          )}
        >
          <Icons.calendar className='mr-2 size-3.5' />
          <span>{value ? value.toLocaleDateString('vi-VN') : placeholder}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='single'
          selected={value}
          disabled={disabled}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
