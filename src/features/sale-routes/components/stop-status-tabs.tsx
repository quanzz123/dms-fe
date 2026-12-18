import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface StopStatusCounts {
  all: number;
  visited: number;
  exception: number;
  not_visited: number;
}

export type StopStatusTabValue = 'all' | 'visited' | 'exception' | 'not_visited';

const triggerClass =
  'rounded-md px-3 py-1.5 text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground';

interface StopStatusTabsProps {
  counts: StopStatusCounts;
  value: StopStatusTabValue;
  onValueChange: (value: StopStatusTabValue) => void;
}

export function StopStatusTabs({ counts, value, onValueChange }: StopStatusTabsProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(v) => onValueChange(v as StopStatusTabValue)}
      className='w-auto'
    >
      <TabsList className='h-auto w-auto rounded-lg bg-primary/5 p-1 gap-1'>
        <TabsTrigger value='all' className={triggerClass}>
          Tất cả ({counts.all})
        </TabsTrigger>
        <TabsTrigger value='visited' className={triggerClass}>
          Đã ghé ({counts.visited})
        </TabsTrigger>
        <TabsTrigger
          value='exception'
          className='rounded-md px-3 py-1.5 text-xs font-medium text-amber-700 data-[state=active]:bg-background data-[state=active]:text-amber-700'
        >
          Ngoại lệ ({counts.exception})
        </TabsTrigger>
        <TabsTrigger value='not_visited' className={triggerClass}>
          Chưa ghé ({counts.not_visited})
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
