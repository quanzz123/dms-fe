import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const pad = (n: number) => String(n).padStart(2, '0');
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i));

interface TimeColumnProps {
  label: string;
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
}

// Cột cuộn chọn giờ/phút; tự cuộn tới giá trị đang chọn khi mở
function TimeColumn({ label, options, selected, onSelect }: TimeColumnProps) {
  return (
    <div
      role='listbox'
      aria-label={label}
      className='flex h-56 w-14 flex-col gap-1 overflow-y-auto'
    >
      {options.map((option) => {
        const isSelected = option === selected;
        return (
          <button
            key={option}
            ref={(el) => {
              if (isSelected) el?.scrollIntoView({ block: 'center' });
            }}
            type='button'
            role='option'
            aria-selected={isSelected}
            onClick={() => onSelect(option)}
            className={cn(
              'hover:bg-accent shrink-0 rounded-md py-1.5 text-center text-sm',
              isSelected && 'bg-primary text-white hover:bg-primary'
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

interface TimePickerInputProps {
  id?: string;
  /** Giá trị dạng HH:mm */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  className?: string;
  'aria-invalid'?: boolean;
}

// Ô chọn giờ: bấm mở popover có 2 cột giờ/phút để trượt chọn
export function TimePickerInput({
  id,
  value,
  onChange,
  onBlur,
  className,
  ...rest
}: TimePickerInputProps) {
  const [open, setOpen] = useState(false);
  const [hour = '00', minute = '00'] = /^\d{2}:\d{2}$/.test(value) ? value.split(':') : [];

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type='button'
          variant='outline'
          className={cn('w-full justify-between font-normal', className)}
          {...rest}
        >
          <span>{value || 'HH:mm'}</span>
          <Icons.clock className='text-muted-foreground size-4' aria-hidden='true' />
        </Button>
      </PopoverTrigger>
      <PopoverContent align='end' className='flex w-auto gap-2 p-2'>
        <TimeColumn
          label='Giờ'
          options={HOURS}
          selected={hour}
          onSelect={(h) => onChange(`${h}:${minute}`)}
        />
        <TimeColumn
          label='Phút'
          options={MINUTES}
          selected={minute}
          onSelect={(m) => onChange(`${hour}:${m}`)}
        />
      </PopoverContent>
    </Popover>
  );
}
