import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toDateParam } from '@/shared/utils';
import { rangeLabel } from '../utils';

interface CompareDatePickerProps {
  // Ngày đang được so, `YYYY-MM-DD`
  value: string;
  // Ngày đang xem; chỉ cho so với ngày trước đó
  date: string;
  onPick: (compareDate: string) => void;
}

function parseDate(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

// Chọn ngày để so sánh ở màn Ngày: nhãn ngày + lịch trong popover
export function CompareDatePicker({ value, date, onPick }: CompareDatePickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          aria-label='Chọn ngày so sánh'
          className='bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary h-7 gap-1.5 rounded-full px-3 font-semibold tabular-nums'
        >
          <Icons.calendar className='size-3.5' aria-hidden='true' />
          {rangeLabel(value, value)}
          <Icons.chevronDown className='size-3.5' aria-hidden='true' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='single'
          required
          selected={parseDate(value)}
          defaultMonth={parseDate(value)}
          disabled={(day) => toDateParam(day) >= date}
          endMonth={parseDate(date)}
          onSelect={(day) => {
            setOpen(false);
            onPick(toDateParam(day));
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
