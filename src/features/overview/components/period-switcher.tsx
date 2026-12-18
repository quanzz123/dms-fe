import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DASHBOARD_PERIOD, DASHBOARD_PERIOD_LABEL, type DashboardPeriod } from '../constants';
import { PeriodPicker } from './period-picker';
import { isCurrentPeriod, periodLabel, shiftPeriod } from '../utils';

interface PeriodSwitcherProps {
  period: DashboardPeriod;
  date: string;
  today: string;
  onChange: (next: { period: DashboardPeriod; date: string }) => void;
}

const PERIODS = Object.values(DASHBOARD_PERIOD);

// Ngày / Tháng / Năm và ‹ kỳ › ; không đi tới kỳ tương lai
export function PeriodSwitcher({ period, date, today, onChange }: PeriodSwitcherProps) {
  const atCurrent = isCurrentPeriod(period, date, today);
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Tabs
        value={period}
        onValueChange={(value) => onChange({ period: value as DashboardPeriod, date })}
      >
        <TabsList className='h-10'>
          {PERIODS.map((value) => (
            <TabsTrigger key={value} value={value} className='px-4'>
              {DASHBOARD_PERIOD_LABEL[value]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className='bg-card flex items-center rounded-md border'>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label='Kỳ trước'
          onClick={() => onChange({ period, date: shiftPeriod(period, date, -1, today) })}
        >
          <Icons.chevronLeft aria-hidden='true' />
        </Button>
        {/* Bấm vào nhãn kỳ để chọn thẳng ngày / tháng / năm */}
        <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
          <PopoverTrigger asChild>
            <Button
              type='button'
              variant='ghost'
              aria-label='Chọn kỳ'
              className='min-w-32 px-2 text-[15px] font-medium tabular-nums'
            >
              {periodLabel(period, date)}
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-auto p-0' align='center'>
            <PeriodPicker
              // key: mở lại thì lưới về đúng năm của kỳ đang xem
              key={`${period}-${date}`}
              period={period}
              date={date}
              today={today}
              onPick={(next) => {
                setPickerOpen(false);
                onChange({ period, date: next });
              }}
            />
          </PopoverContent>
        </Popover>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label='Kỳ sau'
          disabled={atCurrent}
          onClick={() => onChange({ period, date: shiftPeriod(period, date, 1, today) })}
        >
          <Icons.chevronRight aria-hidden='true' />
        </Button>
      </div>

      {!atCurrent && (
        <Button type='button' variant='outline' onClick={() => onChange({ period, date: today })}>
          {period === DASHBOARD_PERIOD.DAY ? 'Hôm nay' : 'Kỳ này'}
        </Button>
      )}
    </div>
  );
}
