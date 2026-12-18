import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface MonthPickerProps {
  /** Ngày đầu tháng, định dạng yyyy-MM-dd */
  value: string;
  onChange: (value: string) => void;
  /** Ngày đầu tháng sớm nhất được chọn (yyyy-MM-dd); các tháng trước đó bị khoá */
  minValue?: string;
  disabled?: boolean;
  placeholder?: string;
}

export function MonthPicker({
  value,
  onChange,
  minValue,
  disabled,
  placeholder = 'Chọn tháng'
}: MonthPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : null;
  const min = minValue ? parseISO(minValue) : null;
  const [viewYear, setViewYear] = useState((selected ?? new Date()).getFullYear());

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setViewYear((selected ?? new Date()).getFullYear());
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='outline'
          disabled={disabled}
          className='w-full justify-start font-normal'
        >
          <Icons.calendar className='size-4' aria-hidden='true' />
          {selected ? format(selected, 'MM/yyyy') : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-64 p-3' align='start'>
        <div className='mb-3 flex items-center justify-between'>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-8'
            aria-label='Năm trước'
            disabled={min != null && viewYear <= min.getFullYear()}
            onClick={() => setViewYear((year) => year - 1)}
          >
            <Icons.chevronLeft className='size-4' />
          </Button>
          <span className='text-sm font-semibold'>{viewYear}</span>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-8'
            aria-label='Năm sau'
            onClick={() => setViewYear((year) => year + 1)}
          >
            <Icons.chevronRight className='size-4' />
          </Button>
        </div>
        <div className='grid grid-cols-3 gap-2'>
          {Array.from({ length: 12 }, (_, index) => {
            const isSelected =
              selected?.getFullYear() === viewYear && selected.getMonth() === index;
            return (
              <Button
                key={index}
                type='button'
                size='sm'
                variant={isSelected ? 'default' : 'outline'}
                disabled={min != null && new Date(viewYear, index, 1) < min}
                onClick={() => {
                  onChange(format(new Date(viewYear, index, 1), 'yyyy-MM-dd'));
                  setOpen(false);
                }}
              >
                Tháng {index + 1}
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
