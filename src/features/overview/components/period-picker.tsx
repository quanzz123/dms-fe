import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { toDateParam } from '@/shared/utils';
import { DASHBOARD_PERIOD, type DashboardPeriod } from '../constants';
import { quarterOf } from '../utils';

interface PeriodPickerProps {
  period: DashboardPeriod;
  // Ngày đại diện của kỳ đang xem, `YYYY-MM-DD`
  date: string;
  today: string;
  onPick: (date: string) => void;
}

// Số năm trên một trang của lưới chọn năm
const YEAR_PAGE = 12;

function parseDate(value: string): Date {
  return new Date(
    Number(value.slice(0, 4)),
    Number(value.slice(5, 7)) - 1,
    Number(value.slice(8, 10))
  );
}

// Ngày đại diện của kỳ vừa chọn: kỳ đang chạy thì lấy hôm nay (không đi tới tương lai)
function representative(start: string, today: string): string {
  return start > today ? today : start;
}

// Nội dung popover chọn kỳ: lịch (Ngày), lưới 12 tháng (Tháng) hoặc lưới năm (Năm)
export function PeriodPicker({ period, date, today, onPick }: PeriodPickerProps) {
  const currentYear = Number(today.slice(0, 4));
  const selectedYear = Number(date.slice(0, 4));
  const [viewYear, setViewYear] = useState(selectedYear);
  // Trang năm: năm cuối của trang, mặc định trang chứa năm đang chọn
  const [lastYear, setLastYear] = useState(
    currentYear - Math.floor((currentYear - selectedYear) / YEAR_PAGE) * YEAR_PAGE
  );

  if (period === DASHBOARD_PERIOD.DAY) {
    return (
      <Calendar
        mode='single'
        required
        selected={parseDate(date)}
        defaultMonth={parseDate(date)}
        disabled={{ after: parseDate(today) }}
        endMonth={parseDate(today)}
        onSelect={(day) => onPick(toDateParam(day))}
      />
    );
  }

  if (period === DASHBOARD_PERIOD.MONTH) {
    const selectedMonth = date.slice(0, 7);
    return (
      <div className='w-64 p-3'>
        <PickerHeader
          label={`Năm ${viewYear}`}
          onPrev={() => setViewYear((year) => year - 1)}
          onNext={viewYear < currentYear ? () => setViewYear((year) => year + 1) : undefined}
        />
        <div className='grid grid-cols-3 gap-2'>
          {Array.from({ length: 12 }, (_, index) => {
            const month = `${viewYear}-${String(index + 1).padStart(2, '0')}`;
            return (
              <PickerCell
                key={month}
                label={`Tháng ${index + 1}`}
                selected={month === selectedMonth}
                disabled={month > today.slice(0, 7)}
                onClick={() => onPick(representative(`${month}-01`, today))}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (period === DASHBOARD_PERIOD.QUARTER) {
    const selectedQuarter = `${selectedYear}-${quarterOf(date)}`;
    const currentQuarter = quarterOf(today);
    return (
      <div className='w-64 p-3'>
        <PickerHeader
          label={`Năm ${viewYear}`}
          onPrev={() => setViewYear((year) => year - 1)}
          onNext={viewYear < currentYear ? () => setViewYear((year) => year + 1) : undefined}
        />
        <div className='grid grid-cols-2 gap-2'>
          {[1, 2, 3, 4].map((quarter) => (
            <PickerCell
              key={quarter}
              label={`Quý ${quarter}`}
              selected={`${viewYear}-${quarter}` === selectedQuarter}
              disabled={viewYear === currentYear && quarter > currentQuarter}
              onClick={() =>
                onPick(
                  representative(
                    `${viewYear}-${String(quarter * 3 - 2).padStart(2, '0')}-01`,
                    today
                  )
                )
              }
            />
          ))}
        </div>
      </div>
    );
  }

  const years = Array.from({ length: YEAR_PAGE }, (_, index) => lastYear - YEAR_PAGE + 1 + index);
  return (
    <div className='w-64 p-3'>
      <PickerHeader
        label={`${years[0]} – ${years[YEAR_PAGE - 1]}`}
        onPrev={() => setLastYear((year) => year - YEAR_PAGE)}
        onNext={lastYear < currentYear ? () => setLastYear((year) => year + YEAR_PAGE) : undefined}
      />
      <div className='grid grid-cols-3 gap-2'>
        {years.map((year) => (
          <PickerCell
            key={year}
            label={String(year)}
            selected={year === selectedYear}
            disabled={year > currentYear}
            onClick={() => onPick(representative(`${year}-01-01`, today))}
          />
        ))}
      </div>
    </div>
  );
}

function PickerHeader({
  label,
  onPrev,
  onNext
}: {
  label: string;
  onPrev: () => void;
  onNext?: () => void;
}) {
  return (
    <div className='mb-3 flex items-center justify-between'>
      <Button
        type='button'
        variant='ghost'
        size='icon'
        className='size-8'
        aria-label='Trước'
        onClick={onPrev}
      >
        <Icons.chevronLeft aria-hidden='true' />
      </Button>
      <span className='text-sm font-medium tabular-nums'>{label}</span>
      <Button
        type='button'
        variant='ghost'
        size='icon'
        className='size-8'
        aria-label='Sau'
        disabled={!onNext}
        onClick={onNext}
      >
        <Icons.chevronRight aria-hidden='true' />
      </Button>
    </div>
  );
}

function PickerCell({
  label,
  selected,
  disabled,
  onClick
}: {
  label: string;
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type='button'
      size='sm'
      variant={selected ? 'default' : 'ghost'}
      disabled={disabled}
      aria-pressed={selected}
      className={cn('font-normal tabular-nums', selected && 'font-medium')}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}
