import { isSameDay, startOfToday } from 'date-fns';
import { useMemo, useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { formatDate } from '@/shared/utils';
import { HOURS, TimeColumn, pad } from './time-field';

const DEFAULT_TIME = '00:00';

interface DateTimeFieldProps {
  id?: string;
  date?: Date;
  // Giờ dạng HH:mm, chuỗi rỗng nếu chưa chọn ngày (chọn ngày thì tự gán 00:00)
  time: string;
  onDateChange: (value?: Date) => void;
  onTimeChange: (value: string) => void;
  // Chữ mờ khi chưa chọn gì (ví dụ hạn chung mà dòng đang theo)
  placeholder?: string;
  minuteStep?: number;
  fieldDisabled?: boolean;
  invalid?: boolean;
  onBlur?: () => void;
}

// Một ô chọn cả ngày và giờ: popover có lịch bên trái, hai cột giờ / phút bên phải.
// Ngày và giờ vẫn là hai giá trị riêng của form (kiểm lỗi riêng), chỉ gộp phần nhập.
export function DateTimeField({
  id,
  date,
  time,
  onDateChange,
  onTimeChange,
  placeholder = 'Chọn ngày giờ...',
  minuteStep = 5,
  fieldDisabled,
  invalid,
  onBlur
}: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);
  const [hour = '', minute = ''] = time.split(':');
  const minutes = useMemo(
    () => Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => pad(i * minuteStep)),
    [minuteStep]
  );

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) onBlur?.();
  };

  const label = [date && formatDate(date), time].filter(Boolean).join(' ');

  // Chọn hôm nay thì khoá giờ, phút đã qua (phút hiện tại cũng khoá vì hạn tính từ giây 00)
  const now = new Date();
  const isToday = !!date && isSameDay(date, now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const isHourDisabled = (item: string) => isToday && Number(item) < now.getHours();
  const isMinuteDisabled = (item: string) =>
    isToday && Number(hour || 0) * 60 + Number(item) <= nowMinutes;

  return (
    // modal: để cuộn cột giờ bằng con lăn chuột được khi ô nằm trong Dialog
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
            label ? 'text-foreground' : 'text-muted-foreground',
            invalid && 'border-destructive'
          )}
        >
          <Icons.calendar className=' size-3.5' />
          <span className='tabular-nums'>{label || placeholder}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <div className='flex flex-col sm:flex-row'>
          {/* required: bấm lại ngày đang chọn không bỏ chọn; xoá bằng nút Xoá */}
          <Calendar
            mode='single'
            required
            selected={date}
            onSelect={(value) => {
              onDateChange(value);
              // Chọn ngày mà chưa có giờ thì mặc định 00:00
              if (!time) onTimeChange(DEFAULT_TIME);
            }}
            disabled={{ before: startOfToday() }}
          />
          {/* Cột giờ / phút cao đúng bằng lịch: khung tuyệt đối nên không kéo giãn popover */}
          <div className='relative border-t sm:w-40 sm:border-t-0 sm:border-l'>
            <div className='flex gap-2 p-3 sm:absolute sm:inset-0'>
              <TimeColumn
                label='Giờ'
                items={HOURS}
                selected={hour}
                isItemDisabled={isHourDisabled}
                onSelect={(next) => onTimeChange(`${next}:${minute || '00'}`)}
                className='min-h-0'
                listClassName='sm:max-h-none sm:min-h-0 sm:flex-1'
              />
              <TimeColumn
                label='Phút'
                items={minutes}
                selected={minute}
                isItemDisabled={isMinuteDisabled}
                onSelect={(next) => onTimeChange(`${hour || '00'}:${next}`)}
                className='min-h-0'
                listClassName='sm:max-h-none sm:min-h-0 sm:flex-1'
              />
            </div>
          </div>
        </div>
        <div className='flex items-center gap-2 border-t p-2'>
          <span className='text-muted-foreground mr-auto px-1 text-sm tabular-nums'>
            {label || 'Chưa chọn'}
          </span>
          {(date || time) && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => {
                onDateChange(undefined);
                onTimeChange('');
              }}
            >
              Xoá
            </Button>
          )}
          <Button type='button' size='sm' onClick={() => handleOpenChange(false)}>
            Xong
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
