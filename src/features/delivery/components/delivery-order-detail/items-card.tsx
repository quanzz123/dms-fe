import { DetailSection } from '@/components/detail/detail-panel';
import { getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/table/data-table';
import { formatDiscount, formatVnd } from '@/shared/utils';
import type { DeliveryDetail, DeliveryOrderItem } from '../../api/types';

const EMPTY_ITEMS: DeliveryOrderItem[] = [];

// Cùng bảng dùng chung với các bảng con khác trong panel (tiêu đề xanh, chỉ kẻ ngang, tiền căn phải)
const itemColumns: ColumnDef<DeliveryOrderItem>[] = [
  {
    id: 'product',
    header: 'Sản phẩm',
    cell: ({ row }) => (
      <div className='min-w-[200px] whitespace-normal'>{row.original.productName ?? '—'}</div>
    )
  },
  {
    id: 'quantity',
    meta: { align: 'right' },
    header: 'SL',
    cell: ({ row }) => `${row.original.quantity} ${row.original.unit ?? ''}`.trim()
  },
  {
    id: 'price',
    meta: { align: 'right' },
    header: 'Đơn giá',
    cell: ({ row }) => formatVnd(row.original.price)
  },
  {
    id: 'lineTotal',
    meta: { align: 'right' },
    header: 'Thành tiền',
    cell: ({ row }) => <span className='font-medium'>{formatVnd(row.original.lineTotal)}</span>
  }
];

interface ItemsCardProps {
  delivery: DeliveryDetail;
}

export function ItemsCard({ delivery }: ItemsCardProps) {
  const items = delivery.order?.items ?? EMPTY_ITEMS;
  const table = useReactTable({
    data: items,
    columns: itemColumns,
    getRowId: (_, index) => String(index),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <DetailSection>
      {delivery.order ? (
        <DataTable table={table} fitContent hidePagination />
      ) : (
        <div className='text-muted-foreground flex min-h-24 items-center justify-center rounded-lg border bg-card text-sm'>
          Không lấy được dữ liệu đơn hàng từ POS
        </div>
      )}

      <div className='ml-auto w-full max-w-xs space-y-2 text-sm'>
        {/* Luôn hiện; đơn không có chiết khấu cả đơn thì là 0 */}
        <div className='flex items-center justify-between'>
          <span className='text-muted-foreground'>Giảm giá đơn: </span>
          <span className='text-foreground'>{formatVnd(delivery.order?.discountAmount ?? 0)}</span>
        </div>
        <div className='flex items-center justify-between'>
          <span className='font-semibold text-foreground'>Tổng tiền: </span>
          <span className='font-semibold text-foreground'>{formatVnd(delivery.total)}</span>
        </div>
      </div>

      <div className='rounded-lg bg-muted/50 px-3 py-2 text-sm whitespace-pre-line text-foreground'>
        <span className='text-muted-foreground'>Ghi chú đơn hàng: </span>
        {delivery.order?.note || '—'}
      </div>
    </DetailSection>
  );
}
