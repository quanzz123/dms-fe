import type { ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { StatusBadge, STATUS_TONE } from '@/components/status-badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { formatShortDateTime } from '@/shared/utils';
import type { SystemNotification } from '../api/types';
import { SYSTEM_TYPE_LABEL, type SystemNotificationType } from '../constants';
import { roleLabel, systemTypeGroup } from '../utils';
import { PushStatusBadge } from './announcement-badges';

export function SystemTypeBadge({ type }: { type: SystemNotificationType }) {
  const group = systemTypeGroup(type);
  return (
    <StatusBadge tone={group?.tone ?? STATUS_TONE.OTHER} className='px-2.5 text-[13px]'>
      {group?.label ?? type}
    </StatusBadge>
  );
}

export function getSystemLogColumns(): ColumnDef<SystemNotification>[] {
  return [
    {
      id: 'createdAt',
      meta: { pinned: 'left' },
      enableSorting: false,
      accessorKey: 'createdAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Thời gian' />,
      cell: ({ row }) => (
        <div className='min-w-[130px] tabular-nums'>
          {formatShortDateTime(row.original.createdAt)}
        </div>
      )
    },
    {
      id: 'type',
      enableSorting: false,
      accessorKey: 'type',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Loại' />,
      cell: ({ row }) => (
        <div className='flex min-w-[150px] flex-col items-start gap-1'>
          <SystemTypeBadge type={row.original.type} />
          <span className='text-muted-foreground text-xs'>
            {SYSTEM_TYPE_LABEL[row.original.type] ?? row.original.type}
          </span>
        </div>
      )
    },
    {
      id: 'title',
      enableSorting: false,
      accessorKey: 'title',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Nội dung' />,
      cell: ({ row }) => (
        <div className='flex max-w-[300px] min-w-[220px] flex-col gap-0.5'>
          <span className='font-medium'>{row.original.title}</span>
          <span className='text-muted-foreground line-clamp-1 text-sm'>{row.original.body}</span>
        </div>
      )
    },
    {
      id: 'recipient',
      enableSorting: false,
      accessorFn: (row) => row.recipient.fullName,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Người nhận' />,
      cell: ({ row }) => (
        <div className='flex min-w-[140px] flex-col'>
          <span>{row.original.recipient.fullName ?? `#${row.original.recipient.id}`}</span>
          <span className='text-muted-foreground text-sm'>
            {roleLabel(row.original.recipient.role)}
          </span>
        </div>
      )
    },
    {
      id: 'read',
      enableSorting: false,
      accessorKey: 'readAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Đã đọc' />,
      cell: ({ row }) =>
        row.original.readAt ? (
          <span className='flex min-w-[120px] items-center gap-1.5'>
            <Icons.checks className='text-primary size-4' aria-hidden='true' />
            {formatShortDateTime(row.original.readAt)}
          </span>
        ) : (
          <span className='text-muted-foreground min-w-[120px]'>Chưa đọc</span>
        )
    },
    {
      id: 'push',
      enableSorting: false,
      accessorKey: 'pushStatus',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Báo về điện thoại' />,
      cell: ({ row }) => (
        <div className='min-w-[100px]'>
          <PushStatusBadge status={row.original.pushStatus} />
        </div>
      )
    }
  ];
}
