import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { PERIOD_TYPE, type PeriodType } from '../../constants';

export const CONTROL_CLASS = 'h-10 text-[15px] md:text-[15px]';
const YEAR_GRID_SIZE = 12;

interface PeriodPickerProps {
  periodType: PeriodType;
  periodValue: string;
  onChange: (periodValue: string) => void;
  // Có thì popover hiện thêm nút Tháng / Quý / Năm để đổi loại kỳ ngay trong ô chọn
  onPeriodTypeChange?: (periodType: PeriodType) => void;
  ariaLabel?: string;
  // Làm mờ ô khi kỳ không còn tác dụng (đang lọc theo khoảng ngày)
  muted?: boolean;
}

const PERIOD_TYPE_OPTIONS: { value: PeriodType; label: string }[] = [
  { value: PERIOD_TYPE.MONTH, label: 'Tháng' },
  { value: PERIOD_TYPE.QUARTER, label: 'Quý' },
  { value: PERIOD_TYPE.YEAR, label: 'Năm' }
];

export function PeriodPicker({
  periodType,
  periodValue,
  onChange,
  onPeriodTypeChange,
  ariaLabel = 'Chọn kỳ',
  muted = false
}: PeriodPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parsePeriodValue(periodType, periodValue);
  const [viewYear, setViewYear] = useState(selected.year);

  // Với tab "Năm", lưới hiển thị một khối 12 năm chứa năm đang xem
  const yearBlockStart = viewYear - (viewYear % YEAR_GRID_SIZE);
  const step = periodType === PERIOD_TYPE.YEAR ? YEAR_GRID_SIZE : 1;

  const options =
    periodType === PERIOD_TYPE.MONTH
      ? Array.from({ length: 12 }, (_, i) => ({
          key: i + 1,
          label: `Tháng ${i + 1}`,
          value: `${viewYear}-${String(i + 1).padStart(2, '0')}`,
          isSelected: selected.year === viewYear && selected.index === i + 1
        }))
      : periodType === PERIOD_TYPE.QUARTER
        ? Array.from({ length: 4 }, (_, i) => ({
            key: i + 1,
            label: `Quý ${i + 1}`,
            value: `Q${i + 1}/${viewYear}`,
            isSelected: selected.year === viewYear && selected.index === i + 1
          }))
        : Array.from({ length: YEAR_GRID_SIZE }, (_, i) => ({
            key: yearBlockStart + i,
            label: String(yearBlockStart + i),
            value: String(yearBlockStart + i),
            isSelected: selected.year === yearBlockStart + i
          }));

  const headerLabel =
    periodType === PERIOD_TYPE.YEAR
      ? `${yearBlockStart} - ${yearBlockStart + YEAR_GRID_SIZE - 1}`
      : viewYear;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setViewYear(selected.year);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          aria-label={ariaLabel}
          className={cn(
            CONTROL_CLASS,
            'bg-card min-w-40 justify-start gap-2 font-normal',
            muted && 'text-muted-foreground'
          )}
        >
          <Icons.calendar className='size-4' aria-hidden='true' />
          {getPeriodLabel(periodType, periodValue)}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-64 p-3' align='start'>
        {onPeriodTypeChange && (
          <div className='bg-segment mb-3 grid grid-cols-3 gap-1 rounded-md p-1'>
            {PERIOD_TYPE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type='button'
                aria-pressed={option.value === periodType}
                className={cn(
                  'text-muted-foreground h-8 rounded text-sm font-medium transition-colors',
                  option.value === periodType
                    ? 'bg-card text-foreground shadow-xs'
                    : 'hover:text-foreground'
                )}
                onClick={() => onPeriodTypeChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
        <div className='mb-3 flex items-center justify-between'>
          <Button
            variant='ghost'
            size='icon'
            className='size-8'
            aria-label='Trước'
            onClick={() => setViewYear((year) => year - step)}
          >
            <Icons.chevronLeft className='size-4' />
          </Button>
          <span className='text-sm font-semibold'>{headerLabel}</span>
          <Button
            variant='ghost'
            size='icon'
            className='size-8'
            aria-label='Sau'
            onClick={() => setViewYear((year) => year + step)}
          >
            <Icons.chevronRight className='size-4' />
          </Button>
        </div>
        <div
          className={cn(
            'grid gap-2',
            periodType === PERIOD_TYPE.QUARTER ? 'grid-cols-2' : 'grid-cols-3'
          )}
        >
          {options.map((option) => (
            <Button
              key={option.key}
              variant={option.isSelected ? 'default' : 'outline'}
              size='sm'
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// periodValue: 'YYYY-MM' | 'Qn/YYYY' | 'YYYY' — `index` là tháng hoặc quý (bỏ qua với kỳ năm)
export function parsePeriodValue(
  periodType: PeriodType,
  periodValue: string
): { year: number; index: number } {
  const currentYear = new Date().getFullYear();

  if (periodType === PERIOD_TYPE.MONTH) {
    const [year, month] = periodValue.split('-').map(Number);
    return { year: year || currentYear, index: month || 1 };
  }
  if (periodType === PERIOD_TYPE.QUARTER) {
    const match = /^Q(\d)\/(\d{4})$/.exec(periodValue);
    return { year: Number(match?.[2]) || currentYear, index: Number(match?.[1]) || 1 };
  }
  return { year: Number(periodValue) || currentYear, index: 1 };
}

export function getDefaultPeriodValue(
  periodType: PeriodType,
  year = new Date().getFullYear()
): string {
  const month = new Date().getMonth() + 1;
  if (periodType === PERIOD_TYPE.MONTH) return `${year}-${String(month).padStart(2, '0')}`;
  if (periodType === PERIOD_TYPE.QUARTER) return `Q${Math.ceil(month / 3)}/${year}`;
  return String(year);
}

function getPeriodLabel(periodType: PeriodType, periodValue: string): string {
  const { year, index } = parsePeriodValue(periodType, periodValue);
  if (periodType === PERIOD_TYPE.MONTH) return `Tháng ${index}/${year}`;
  if (periodType === PERIOD_TYPE.QUARTER) return `Quý ${index}/${year}`;
  return `Năm ${year}`;
}
