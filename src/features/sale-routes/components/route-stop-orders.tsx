import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { formatDateTime, formatVnd } from '@/shared/utils';
import type { VisitOrder } from '../api/types';

interface RouteStopOrdersProps {
  orders?: VisitOrder[];
}

// Ô đơn hàng của điểm ghé: hiện đơn đầu tiên, các đơn còn lại gộp thành +N và xem đủ trong tooltip
export function RouteStopOrders({ orders = [] }: RouteStopOrdersProps) {
  const [first, ...rest] = orders;

  if (!first) {
    return (
      <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
        <span className='text-muted-foreground'>—</span>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col justify-center', 'min-w-[140px] gap-1')}>
      <div className='flex items-center gap-2'>
        <span className='font-medium text-foreground'>{first.code}</span>
        {rest.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge variant='outline' className='w-fit cursor-default text-sm font-medium'>
                +{rest.length}
              </Badge>
            </TooltipTrigger>
            <TooltipContent className='space-y-1.5'>
              {orders.map((order) => (
                <div key={order.posInvoiceId} className='tabular-nums'>
                  {order.code} · {formatVnd(order.total)} · {formatDateTime(order.createdAt)}
                </div>
              ))}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      <div className='text-muted-foreground tabular-nums'>{formatVnd(first.total)}</div>
    </div>
  );
}
