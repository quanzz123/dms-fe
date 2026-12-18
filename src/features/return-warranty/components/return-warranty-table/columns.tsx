import type { ColumnDef } from '@tanstack/react-table';
import { ImageThumb } from '@/components/ui/image-stack';
import { cn } from '@/lib/utils';
import type { ReturnRequest } from '../../api/types';
import { formatSenderMeta } from '../../utils';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { ReturnKindBadge } from '../return-kind-badge';
import { ReturnStatusBadge } from '../return-status-badge';
import { formatShortDateTime } from '@/shared/utils';

export function getReturnColumns(): ColumnDef<ReturnRequest>[] {
  return [
    {
      id: 'code',
      meta: { pinned: 'left' },
      enableSorting: false,
      accessorKey: 'code',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Mã yêu cầu' />,
      cell: ({ row }) => (
        // Ảnh phiếu đứng trước mã yêu cầu, thay cho cột ảnh riêng
        <div className='flex min-w-[160px] items-center gap-3'>
          <ImageThumb
            images={row.original.photos.map((photo) => ({
              id: String(photo.mediaId),
              url: photo.url
            }))}
            title={`Ảnh phiếu ${row.original.code}`}
          />
          <span className='font-mono font-normal text-foreground'>{row.original.code}</span>
        </div>
      )
    },
    {
      id: 'type',
      enableSorting: false,
      accessorKey: 'type',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Loại yêu cầu' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[120px]')}>
          <ReturnKindBadge kind={row.original.type} />
        </div>
      )
    },
    {
      id: 'customer',
      enableSorting: false,
      accessorFn: (row) => row.customer.name,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Khách hàng' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[200px]')}>
          <span className='font-normal text-foreground'>{row.original.customer.name}</span>
        </div>
      )
    },
    {
      id: 'sender',
      enableSorting: false,
      accessorFn: (row) => row.sender.fullName,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Người gửi' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[180px]')}>
          <span className='font-normal text-foreground'>{row.original.sender.fullName}</span>
          <span className='text-muted-foreground text-sm'>
            {formatSenderMeta(row.original.sender)}
          </span>
        </div>
      )
    },
    {
      id: 'orderCode',
      enableSorting: false,
      accessorFn: (row) => row.order?.code ?? '',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Đơn hàng gốc' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[130px] font-mono font-normal')}>
          {row.original.order?.code ?? '—'}
        </div>
      )
    },
    {
      id: 'status',
      enableSorting: false,
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Trạng thái' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[130px]')}>
          <ReturnStatusBadge status={row.original.status} />
        </div>
      )
    },
    {
      id: 'createdAt',
      enableSorting: false,
      accessorKey: 'createdAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Ngày tạo' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[150px]')}>
          {formatShortDateTime(row.original.createdAt)}
        </div>
      )
    }
  ];
}
