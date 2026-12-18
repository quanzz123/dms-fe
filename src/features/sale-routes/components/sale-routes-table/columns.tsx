import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import { ROUTE_END_KIND, ROUTE_RECURRENCE, ROUTE_SCHEDULE_TYPE } from '@/constants';
import type { ApiRouteEndKind, SaleRouteListItem } from '../../api/types';
import { Icons } from '@/components/icons';
import { formatDate } from '@/shared/utils';
import { RouteStatusBadge } from '../route-status-badge';
import { RouteStopsProgress } from '../route-stops-progress';
import { getUnvisitedReasonLabel } from '../../utils/unvisited-reason';

// Cách tuyến kết thúc (chỉ có khi status = ended)
const END_KIND_LABELS: Record<ApiRouteEndKind, string> = {
  [ROUTE_END_KIND.COMPLETED]: 'Ghé đủ điểm',
  [ROUTE_END_KIND.BY_SALE]: 'Sale kết thúc',
  [ROUTE_END_KIND.BY_SYSTEM]: 'Hệ thống đóng'
};

const WEEKDAY_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

function formatSchedule(schedule?: SaleRouteListItem['schedule']) {
  if (schedule?.type !== ROUTE_SCHEDULE_TYPE.RECURRING) return 'Tuỳ chọn';
  if (schedule.recurrence === ROUTE_RECURRENCE.WEEKLY && schedule.weekdays?.length) {
    return `Định kỳ • ${schedule.weekdays.map((d) => WEEKDAY_LABELS[d - 1] ?? d).join(', ')}`;
  }
  if (schedule.recurrence === ROUTE_RECURRENCE.BIWEEKLY && schedule.weekdays?.length) {
    return `2 tuần/lần • ${schedule.weekdays.map((d) => WEEKDAY_LABELS[d - 1] ?? d).join(', ')}`;
  }
  if (schedule.recurrence === ROUTE_RECURRENCE.MONTHLY && schedule.monthDays?.length) {
    return `Định kỳ • Ngày ${schedule.monthDays.join(', ')}`;
  }
  return 'Định kỳ';
}

function formatTime(value?: string | null) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export const salesRouteColumns: ColumnDef<SaleRouteListItem>[] = [
  {
    id: 'employeeName',
    meta: { pinned: 'left' },
    accessorFn: (row) => row?.sale?.fullName ?? '',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Nhân viên Sale' />,
    cell: ({ row }) => {
      const sale = row?.original?.sale;
      const absentSale = row?.original?.absentSale;
      if (!sale?.fullName) {
        return <span className='text-muted-foreground'>Chưa phân công</span>;
      }
      return (
        <div className='flex flex-col justify-center min-w-[150px]'>
          <div>
            <div className='font-medium text-foreground'>{sale.fullName}</div>
            {absentSale && (
              <div className='text-muted-foreground'>
                Đi thay cho{' '}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      to='/employees/sales'
                      search={{ keyword: absentSale.fullName, expanded: absentSale.userId }}
                      className='hover:text-primary hover:underline'
                    >
                      {absentSale.fullName}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>Xem hồ sơ nhân viên nghỉ</TooltipContent>
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      );
    },
    enableSorting: false
  },
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Tuyến đi' />,
    cell: ({ row }) => {
      const name = row?.original?.name || '—';
      const schedule = formatSchedule(row?.original?.schedule);
      return (
        <div
          className={cn(
            'flex flex-col justify-center',
            'w-[240px] min-w-[180px] max-w-[240px] whitespace-normal'
          )}
        >
          <div className='font-regular text-foreground line-clamp-2 break-words' title={name}>
            {name}
          </div>
          <div className='text-muted-foreground mt-1 line-clamp-2 break-words' title={schedule}>
            {schedule}
          </div>
        </div>
      );
    },
    enableSorting: false
  },
  {
    id: 'progress',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Điểm đã ghé' />,
    cell: ({ row }) => (
      <RouteStopsProgress
        completed={row.original.progress?.done}
        total={row.original.progress?.total}
      />
    ),
    enableSorting: false
  },
  {
    id: 'notVisited',
    accessorFn: (row) => row?.counts?.notVisited ?? 0,
    header: ({ column }) => <DataTableColumnHeader column={column} title='Điểm không ghé' />,
    cell: ({ row }) => {
      const unvisitedStops = row?.original?.skippedCount;
      const reasonLabel = getUnvisitedReasonLabel(row?.original?.pendingReasonCount);

      return (
        <div className='flex flex-col justify-center min-w-[100px] gap-1'>
          <div className='font-regular text-foreground'>
            {unvisitedStops !== null && unvisitedStops !== undefined ? unvisitedStops : '—'}
          </div>
          {reasonLabel && (
            <div className='flex items-center gap-1 text-muted-foreground'>
              <span>•</span>
              <span>{reasonLabel}</span>
            </div>
          )}
        </div>
      );
    },
    enableSorting: false
  },

  {
    id: 'time',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Thời gian thực hiện' />,
    cell: ({ row }) => {
      const startTime = formatTime(row?.original?.startedAt);
      const endTime = formatTime(row?.original?.endedAt);

      if (!startTime && !endTime) {
        return <span className='text-muted-foreground'>—</span>;
      }

      return (
        <div className='flex flex-col justify-center min-w-[140px] text-muted-foreground'>
          <div className='flex items-center gap-1.5'>
            <span>{startTime || '—'}</span>
            <Icons.arrowRight className='size-3' />
            <span>{endTime || '—'}</span>
          </div>
        </div>
      );
    },
    enableSorting: false
  },
  {
    // `id` khai báo rõ vì useDataTable chỉ nhận sort của cột có id
    id: 'routeDate',
    accessorKey: 'routeDate',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Ngày thực hiện' />,
    cell: ({ row }) => (
      <span className='min-w-[100px] text-foreground'>{formatDate(row.original.routeDate)}</span>
    )
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Trạng thái' />,
    cell: ({ row }) => {
      const { status, endKind } = row?.original ?? {};
      return (
        <div className={cn('flex flex-col justify-center', 'items-start gap-1')}>
          <RouteStatusBadge status={status} />
          {endKind && <div className='text-muted-foreground'>{END_KIND_LABELS[endKind]}</div>}
        </div>
      );
    },
    enableSorting: false
  }
];
