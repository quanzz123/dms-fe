import { useMemo } from 'react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '@/components/ui/table/data-table';
import { transferRoutesQueryOptions } from '../api/queries';
import type { TransferRoute } from '../api/types';
import { getTransferRouteColumns } from './transfer-route-columns';

const ROUTE_LIMIT = 20;
const EMPTY_ITEMS: TransferRoute[] = [];

interface TransferRouteListProps {
  saleUserId: number;
}

// Các tuyến của nhân viên sẽ được chuyển, để admin xem lại trước khi xác nhận
export function TransferRouteList({ saleUserId }: TransferRouteListProps) {
  const { data, isPending, isError } = useQuery(
    transferRoutesQueryOptions({ saleUserId, limit: ROUTE_LIMIT, offset: 0 })
  );
  const items = data?.items ?? EMPTY_ITEMS;
  const total = data?.meta.total ?? 0;
  const columns = useMemo(() => getTransferRouteColumns(), []);

  const table = useReactTable({
    data: items,
    columns,
    getRowId: (route) => String(route.id),
    getCoreRowModel: getCoreRowModel()
  });

  if (isError) {
    return <p className='text-destructive text-sm'>Không thể tải danh sách tuyến</p>;
  }

  return (
    <div className='space-y-2'>
      <DataTable
        table={table}
        fitContent
        hidePagination
        isLoading={isPending}
        emptyMessage='Nhân viên này chưa có tuyến'
      />
      {total > items.length && (
        <p className='text-muted-foreground text-xs'>
          Hiển thị {items.length}/{total} tuyến
        </p>
      )}
    </div>
  );
}
