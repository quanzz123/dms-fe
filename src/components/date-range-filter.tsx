import { useState } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { FILTER_CONTROL_CLASS } from '@/components/filter-bar';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { formatDate } from '@/shared/utils';

interface DateRangeFilterProps {
  from?: string;
  to?: string;
  onChange: (range: { from?: string; to?: string }) => void;
  // Số ngày tối đa của một khoảng; bỏ trống là không giới hạn
  maxDays?: number;
  placeholder?: string;
  // Cho phép bỏ chọn (về mặc định của API)
  clearable?: boolean;
  'aria-label': string;
}

const toParam = (date: Date) => format(date, 'yyyy-MM-dd');

// Ô lọc khoảng ngày cùng kiểu với toolbar tuyến đi: chỉ áp khi đã chọn đủ từ - đến
export function DateRangeFilter({
  from,
  to,
  onChange,
  maxDays,
  placeholder = 'Chọn khoảng ngày...',
  clearable = true,
  'aria-label': ariaLabel
}: DateRangeFilterProps) {
  const applied: DateRange | undefined = from
    ? { from: parseISO(from), to: to ? parseISO(to) : undefined }
    : undefined;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>(applied);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) setDraft(applied);
  };

  // Lịch range tự coi lần bấm đầu là khoảng một ngày (from = to), nên tự đếm lần bấm theo ngày được bấm:
  // lần 1 chỉ đặt ngày bắt đầu, lần 2 mới áp và đóng (bấm lại cùng ngày là lọc đúng một ngày)
  const handleSelect = (_range: DateRange | undefined, day: Date) => {
    if (!draft?.from || draft.to) {
      setDraft({ from: day, to: undefined });
      return;
    }
    const [start, end] = day < draft.from ? [day, draft.from] : [draft.from, day];
    setDraft({ from: start, to: end });
    setOpen(false);
    onChange({ from: toParam(start), to: toParam(end) });
  };

  const rangeStart = maxDays && draft?.from && !draft.to ? draft.from : undefined;
  const disabledDays =
    rangeStart && maxDays
      ? [
          { before: addDays(rangeStart, -(maxDays - 1)) },
          { after: addDays(rangeStart, maxDays - 1) }
        ]
      : undefined;

  const label = !applied?.from
    ? placeholder
    : !applied.to || from === to
      ? formatDate(applied.from)
      : `${formatDate(applied.from)} - ${formatDate(applied.to)}`;

  return (
    <div className='flex items-center'>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant='outline'
            aria-label={ariaLabel}
            className={cn(
              FILTER_CONTROL_CLASS,
              'bg-card min-w-56 justify-start gap-2 font-normal',
              from ? 'text-foreground' : 'text-muted-foreground',
              clearable && from && 'rounded-r-none border-r-0'
            )}
          >
            <Icons.calendar className='size-4' aria-hidden='true' />
            <span>{label}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-auto p-0' align='start'>
          <Calendar
            mode='range'
            numberOfMonths={2}
            defaultMonth={applied?.from}
            // Đang chờ ngày kết thúc: tô ngày bắt đầu như một ngày đã chọn cho dễ thấy
            selected={draft?.from && !draft.to ? { from: draft.from, to: draft.from } : draft}
            onSelect={handleSelect}
            disabled={disabledDays}
          />
          <p className='text-muted-foreground border-t px-3 py-2 text-xs'>
            {draft?.from && !draft.to
              ? `Từ ${formatDate(draft.from)}: chọn ngày kết thúc (bấm lại ngày này để lọc một ngày)`
              : 'Chọn ngày bắt đầu'}
            {maxDays ? ` · tối đa ${maxDays} ngày` : ''}
          </p>
        </PopoverContent>
      </Popover>
      {clearable && from && (
        <Button
          variant='outline'
          size='icon'
          aria-label='Bỏ lọc ngày'
          className={cn(FILTER_CONTROL_CLASS, 'bg-card w-10 rounded-l-none')}
          onClick={() => onChange({ from: undefined, to: undefined })}
        >
          <Icons.close className='size-4' aria-hidden='true' />
        </Button>
      )}
    </div>
  );
}
