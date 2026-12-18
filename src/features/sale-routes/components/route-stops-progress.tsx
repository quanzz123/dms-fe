import { cn } from '@/lib/utils';

export interface RouteStopsProgressProps {
  completed?: number | null;
  total?: number | null;
  className?: string;
}

export function calculateRouteProgress(completed?: number | null, total?: number | null) {
  const completedStops = completed ?? 0;
  const totalStops = total ?? 0;
  const percentage =
    totalStops > 0 ? Math.min(100, Math.round((completedStops / totalStops) * 100)) : 0;
  const isCompleted = totalStops > 0 && completedStops >= totalStops;

  return { completedStops, totalStops, percentage, isCompleted };
}

export function RouteStopsProgress({
  completed = 0,
  total = 0,
  className
}: RouteStopsProgressProps) {
  const { completedStops, totalStops, percentage, isCompleted } = calculateRouteProgress(
    completed,
    total
  );

  return (
    <div className={cn('flex items-center gap-2 min-w-[160px]', className)}>
      <div className='flex-1 bg-gray-200 dark:bg-muted rounded-full h-1.5 min-w-[60px] overflow-hidden'>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            isCompleted ? 'bg-emerald-700' : 'bg-primary'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className='font-medium text-foreground text-xs whitespace-nowrap'>
        {completedStops}/{totalStops}
      </span>
    </div>
  );
}
