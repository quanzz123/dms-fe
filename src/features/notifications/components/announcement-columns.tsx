import { Fragment } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { formatShortDateTime } from '@/shared/utils';
import type { Announcement } from '../api/types';
import { ANNOUNCEMENT_STATUS } from '../constants';
import { formatCount, formatRate, readRate } from '../utils';
import { AnnouncementStatusBadge, AudienceBadge } from './announcement-badges';
import {
  ACTION_LABEL,
  ANNOUNCEMENT_ACTION,
  actionsFor,
  type AnnouncementAction
} from './use-announcement-actions';

// Thanh tỉ lệ đã đọc của một thông báo đã gửi
export function ReadProgress({ read, total }: { read: number; total: number | null }) {
  const rate = readRate(read, total);
  return (
    <div className='flex min-w-[120px] flex-col gap-1.5'>
      <div className='flex items-baseline justify-between gap-2 text-sm'>
        <span className='tabular-nums'>
          {formatCount(read)}/{formatCount(total ?? 0)}
        </span>
        <span className='text-muted-foreground text-xs tabular-nums'>{formatRate(rate)}</span>
      </div>
      <div
        className='bg-muted h-1.5 overflow-hidden rounded-full'
        role='progressbar'
        aria-label='Tỉ lệ đã đọc'
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round((rate ?? 0) * 100)}
      >
        <div
          className='bg-primary h-full rounded-full transition-[width]'
          style={{ width: `${Math.round((rate ?? 0) * 100)}%` }}
        />
      </div>
    </div>
  );
}

function RowActions({
  item,
  onAction
}: {
  item: Announcement;
  onAction: (action: AnnouncementAction, item: Announcement) => void;
}) {
  const actions = actionsFor(item);
  if (actions.length === 0) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          aria-label={`Thao tác với ${item.title}`}
          // Không mở panel của dòng khi bấm menu
          onClick={(event) => event.stopPropagation()}
        >
          <Icons.moreHorizontal className='size-4' aria-hidden='true' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' onClick={(event) => event.stopPropagation()}>
        {actions.map((action) => (
          <Fragment key={action}>
            {action === ANNOUNCEMENT_ACTION.DELETE && <DropdownMenuSeparator />}
            <DropdownMenuItem
              variant={action === ANNOUNCEMENT_ACTION.DELETE ? 'destructive' : 'default'}
              onSelect={() => onAction(action, item)}
            >
              {action === ANNOUNCEMENT_ACTION.EDIT && <Icons.edit aria-hidden='true' />}
              {action === ANNOUNCEMENT_ACTION.SEND && <Icons.send aria-hidden='true' />}
              {action === ANNOUNCEMENT_ACTION.UNSCHEDULE && <Icons.clock aria-hidden='true' />}
              {action === ANNOUNCEMENT_ACTION.DELETE && <Icons.trash aria-hidden='true' />}
              {ACTION_LABEL[action]}
            </DropdownMenuItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function getAnnouncementColumns(
  onAction: (action: AnnouncementAction, item: Announcement) => void
): ColumnDef<Announcement>[] {
  return [
    {
      id: 'title',
      meta: { pinned: 'left' },
      enableSorting: false,
      accessorKey: 'title',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Thông báo' />,
      cell: ({ row }) => (
        <div className='flex max-w-[280px] min-w-[220px] flex-col gap-0.5'>
          <span className='text-foreground line-clamp-2 font-medium'>{row.original.title}</span>
          {row.original.attachmentCount > 0 && (
            <span className='text-muted-foreground flex items-center gap-1 text-sm'>
              <Icons.paperclip className='size-3.5' aria-hidden='true' />
              {row.original.attachmentCount} tệp đính kèm
            </span>
          )}
        </div>
      )
    },
    {
      id: 'audience',
      enableSorting: false,
      accessorKey: 'audience',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Gửi tới' />,
      cell: ({ row }) => (
        <div className='min-w-[140px]'>
          <AudienceBadge audience={row.original.audience} />
        </div>
      )
    },
    {
      id: 'status',
      enableSorting: false,
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Trạng thái' />,
      cell: ({ row }) => (
        <div className='min-w-[110px]'>
          <AnnouncementStatusBadge status={row.original.status} />
        </div>
      )
    },
    {
      id: 'when',
      enableSorting: false,
      accessorFn: (row) => row.sentAt ?? row.scheduledAt,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Thời gian gửi' />,
      cell: ({ row }) => {
        const { status, sentAt, scheduledAt } = row.original;
        if (status === ANNOUNCEMENT_STATUS.SENT) {
          return <div className='min-w-[140px]'>{formatShortDateTime(sentAt)}</div>;
        }
        if (status === ANNOUNCEMENT_STATUS.SCHEDULED) {
          return (
            <div className='flex min-w-[140px] items-center gap-1.5'>
              <Icons.clock className='text-primary size-3.5' aria-hidden='true' />
              {formatShortDateTime(scheduledAt)}
            </div>
          );
        }
        return <div className='text-muted-foreground min-w-[120px]'>Chưa đặt lịch</div>;
      }
    },
    {
      id: 'read',
      enableSorting: false,
      accessorKey: 'readCount',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Đã đọc' />,
      cell: ({ row }) =>
        row.original.status === ANNOUNCEMENT_STATUS.SENT ? (
          <ReadProgress read={row.original.readCount} total={row.original.recipientCount} />
        ) : (
          <span className='text-muted-foreground'>—</span>
        )
    },
    {
      id: 'createdAt',
      enableSorting: false,
      accessorKey: 'createdAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Tạo lúc' />,
      cell: ({ row }) => (
        <div className='text-muted-foreground min-w-[120px]'>
          {formatShortDateTime(row.original.createdAt)}
        </div>
      )
    },
    {
      id: 'actions',
      enableSorting: false,
      header: () => <span className='sr-only'>Thao tác</span>,
      cell: ({ row }) => (
        <div className='flex justify-end'>
          <RowActions item={row.original} onAction={onAction} />
        </div>
      )
    }
  ];
}
