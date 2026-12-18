import type { Column, ColumnDef } from '@tanstack/react-table';
import { ImageThumb } from '@/components/ui/image-stack';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import { DELIVERY_STATUS, POS_ORDER_STATUS } from '@/constants';
import type { DeliveryItem } from '../../api/types';
import { POS_ORDER_STATUS_LABEL } from '../../constants';
import { getDeliveryDriversSummary } from '../../utils';
import { DeliveryStatusBadge } from '../status-badges';
import { formatDateTime, formatVnd } from '@/shared/utils';

const SUBTITLE_CLASS = 'text-muted-foreground text-sm';

// Dòng phụ dưới trạng thái giao: lý do thất bại gần nhất, hoặc số lần giao khi đã giao nhiều lần
function getStatusNote(item: DeliveryItem): string | null {
  if (item.lastFailureReason?.name && item.status === DELIVERY_STATUS.FAILED) {
    return item.lastFailureReason.name;
  }
  if (item.attemptCount > 1) return `Lần giao thứ ${item.attemptCount}`;
  return null;
}

export function getDeliveryColumns(): ColumnDef<DeliveryItem>[] {
  return [
    {
      id: 'orderNumber',
      meta: { pinned: 'left' },
      accessorKey: 'code',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryItem, unknown> }) => (
        <DataTableColumnHeader column={column} title='Mã đơn hàng' />
      ),
      cell: ({ row }) => (
        // Ảnh giao hàng đứng trước mã đơn, thay cho cột ảnh riêng
        <div className='flex min-w-[180px] items-center gap-3'>
          <ImageThumb
            images={(row.original.photos ?? []).map((photo) => ({
              id: String(photo.mediaId),
              url: photo.url
            }))}
            title={`Hình ảnh ${row.original.code}`}
          />
          <div className='flex flex-col justify-center gap-0.5'>
            <span className='font-medium'>{row.original.code}</span>
            <span className={SUBTITLE_CLASS}>{row.original.itemCount} mặt hàng</span>
          </div>
        </div>
      )
    },
    {
      id: 'customerName',
      header: () => <div>Khách hàng</div>,
      enableSorting: false,
      cell: ({ row }) => (
        <div className='flex max-w-[320px] min-w-[220px] flex-col justify-center gap-0.5'>
          <span>{row.original.customerName || 'Khách lẻ'}</span>
          {row.original.deliveryAddress && (
            <span className={cn(SUBTITLE_CLASS, 'truncate')} title={row.original.deliveryAddress}>
              {row.original.deliveryAddress}
            </span>
          )}
        </div>
      )
    },
    {
      id: 'codAmount',
      meta: { align: 'right' },
      accessorKey: 'total',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryItem, unknown> }) => (
        <DataTableColumnHeader column={column} title='Giá trị đơn hàng' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[120px] font-medium text-foreground'
          )}
        >
          {formatVnd(row.original.total)}
        </div>
      )
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: () => <div>TT giao hàng</div>,
      enableSorting: false,
      cell: ({ row }) => (
        <div className='flex min-w-[140px] flex-col items-start justify-center gap-1'>
          <DeliveryStatusBadge status={row.original.status} />
          {getStatusNote(row.original) && (
            <span className={SUBTITLE_CLASS}>{getStatusNote(row.original)}</span>
          )}
        </div>
      )
    },
    {
      id: 'orderStatus',
      accessorKey: 'orderStatus',
      header: () => <div>Trạng thái đơn</div>,
      enableSorting: false,
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[120px]',
            row.original.orderStatus === POS_ORDER_STATUS.CANCELLED && 'text-destructive'
          )}
        >
          {row.original.orderStatus ? POS_ORDER_STATUS_LABEL[row.original.orderStatus] : '—'}
        </div>
      )
    },
    {
      id: 'employee',
      accessorFn: (row) => row.driver?.fullName ?? '',
      header: () => <div>Nhân viên giao</div>,
      enableSorting: false,
      cell: ({ row }) => {
        const { name, extraCount, allNames } = getDeliveryDriversSummary(row.original);
        return (
          <div className='flex min-w-[150px] flex-col justify-center gap-0.5'>
            <span title={allNames}>
              {name}
              {extraCount > 0 && <span className={SUBTITLE_CLASS}> +{extraCount}</span>}
            </span>
            {row.original.deliveredByAdmin && (
              <span className={SUBTITLE_CLASS}>Admin xác nhận giao</span>
            )}
          </div>
        );
      }
    },
    {
      id: 'deliveryNote',
      accessorKey: 'deliveryNote',
      header: () => <div>Ghi chú giao hàng</div>,
      enableSorting: false,
      cell: ({ row }) => (
        <div
          className={cn('flex flex-col justify-center', 'w-[240px] font-normal text-foreground')}
        >
          {/* Ưu tiên xuống dòng; chỉ khi quá 4 dòng mới cắt và thêm "..." */}
          <p className='line-clamp-4 break-words whitespace-normal'>
            {row.original.deliveryNote || '—'}
          </p>
        </div>
      )
    },
    {
      id: 'updatedAt',
      accessorKey: 'updatedAt',
      header: () => <div>Ngày cập nhật</div>,
      enableSorting: false,
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[140px] font-normal text-foreground'
          )}
        >
          {formatDateTime(row.original.updatedAt)}
        </div>
      )
    }
  ];
}
