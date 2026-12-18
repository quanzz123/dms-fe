import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/shared/utils';
import { Progress } from '@/components/ui/progress';
import type { Mission } from '../../api/types';
import { MissionStatusBadge } from '../ui/mission-status-badge';
import { CellAction } from './cell-action';

// Phần trăm hoàn thành 0-100; tổng bằng 0 thì là 0
const getProgressPercent = (done: number, total: number) =>
  total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;

export function getMissionColumns(): ColumnDef<Mission>[] {
  return [
    {
      id: 'title',
      enableSorting: false,
      accessorKey: 'title',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Nhiệm vụ' />,
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'flex max-w-[360px] min-w-[260px] flex-col gap-0.5'
          )}
        >
          {/* Dài thì xuống hàng, quá 2 dòng thì cắt và hiện "..." (rê chuột xem đủ) */}
          <span
            className='text-foreground line-clamp-2 font-normal break-words whitespace-normal'
            title={row.original.title}
          >
            {row.original.title}
          </span>
        </div>
      )
    },
    {
      id: 'assignee',
      enableSorting: false,
      accessorFn: (row) => row.assignees.map((user) => user.fullName).join(', '),
      header: ({ column }) => <DataTableColumnHeader column={column} title='Giao cho' />,
      cell: ({ row }) => {
        const count = row.original.assigneeCount ?? 0;
        const label =
          count < 1
            ? '-'
            : count === 1
              ? (row.original.assignees[0]?.fullName ?? '-')
              : `${count} người`;
        return (
          <div className={cn('flex flex-col justify-center', 'min-w-[200px]')}>
            <span className='text-foreground font-normal'>{label}</span>
          </div>
        );
      }
    },
    {
      id: 'deadline',
      enableSorting: false,
      accessorKey: 'dueAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Hạn' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[150px]')}>
          {formatDateTime(row.original.dueAt)}
        </div>
      )
    },
    {
      id: 'status',
      enableSorting: false,
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Trạng thái' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <MissionStatusBadge status={row.original.status} />
        </div>
      )
    },
    {
      id: 'progress',
      enableSorting: false,
      accessorFn: (row) => getProgressPercent(row.progress.done, row.progress.total),
      header: ({ column }) => <DataTableColumnHeader column={column} title='Tiến độ' />,
      cell: ({ row }) => {
        const { done, total } = row.original.progress;
        return (
          <div className='flex min-w-[160px] items-center gap-2'>
            <Progress
              value={getProgressPercent(done, total)}
              className='h-1.5 min-w-[60px] flex-1'
            />
            <span className='text-foreground text-xs font-medium whitespace-nowrap'>
              {done}/{total}
            </span>
          </div>
        );
      }
    },
    {
      id: 'actions',
      size: 96,
      minSize: 96,
      maxSize: 96,
      enableSorting: false,
      header: () => <div className='text-center'>Thao tác</div>,
      cell: ({ row }) => <CellAction data={row.original} />
    }
  ];
}
