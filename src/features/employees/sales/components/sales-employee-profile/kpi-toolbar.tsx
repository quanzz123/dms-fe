import { PERIOD_TYPE } from '@/features/employees/shared/constants';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { KpiPeriodType } from '../../api/types';

export const PERIOD_TABS: { value: KpiPeriodType; label: string }[] = [
  { value: PERIOD_TYPE.MONTH, label: 'Tháng' },
  { value: PERIOD_TYPE.QUARTER, label: 'Quý' },
  { value: PERIOD_TYPE.YEAR, label: 'Năm' }
];

export interface ToolbarFilter {
  periodType: KpiPeriodType;
  year: number;
}

export const createDefaultToolbarFilter = (): ToolbarFilter => ({
  periodType: PERIOD_TYPE.MONTH,
  year: new Date().getFullYear()
});

interface KpiToolbarProps {
  filter: ToolbarFilter;
  onFilterChange: (filter: ToolbarFilter) => void;
  /** Ẩn nhóm Tháng / Quý / Năm khi không truyền (tab không lọc theo loại kỳ) */
  showPeriodType?: boolean;
}

export function KpiToolbar({ filter, onFilterChange, showPeriodType = true }: KpiToolbarProps) {
  const { periodType, year } = filter;

  return (
    <div role='toolbar' className='flex w-full flex-wrap items-center gap-3'>
      <div className='flex flex-wrap items-center gap-3'>
        {showPeriodType && (
          <Tabs
            value={periodType}
            onValueChange={(value) =>
              onFilterChange({ ...filter, periodType: value as KpiPeriodType })
            }
          >
            <TabsList>
              {PERIOD_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className='px-4'>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}

        <div className='flex h-10 items-center gap-1 rounded-md border border-border bg-card px-1'>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-8'
            aria-label='Năm trước'
            onClick={() => onFilterChange({ ...filter, year: year - 1 })}
          >
            <ChevronLeftIcon className='size-4' />
          </Button>
          <span className='min-w-20 text-center text-sm font-medium' aria-live='polite'>
            Năm {year}
          </span>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-8'
            aria-label='Năm sau'
            onClick={() => onFilterChange({ ...filter, year: year + 1 })}
          >
            <ChevronRightIcon className='size-4' />
          </Button>
        </div>
      </div>
    </div>
  );
}
