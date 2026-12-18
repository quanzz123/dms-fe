import { useMemo } from 'react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '@/components/ui/table/data-table';
import { customerRoutesOptions } from '../../../../../api/queries';
import type { CustomerRoute } from '../../../../../api/types';
import { customerRouteColumns } from './columns';
import { OverviewTableSection } from '../overview-table-section';

const EMPTY_ITEMS: CustomerRoute[] = [];
// giới hạn 5 bản ghi đầu
const MAX_ROWS = 5;

export function CustomerRoutesTable({ customerId }: { customerId: string }) {
  const { data, isError } = useQuery(customerRoutesOptions(customerId));
  const items = useMemo(() => data?.items.slice(0, MAX_ROWS) ?? EMPTY_ITEMS, [data]);

  const table = useReactTable({
    data: items,
    columns: customerRouteColumns,
    getRowId: (route) => String(route.routeId),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <OverviewTableSection title='Tuyến có khách này'>
      {isError ? (
        <div className='text-muted-foreground flex min-h-24 items-center justify-center rounded-lg border bg-card text-sm'>
          Không tải được danh sách tuyến.
        </div>
      ) : (
        <DataTable table={table} fitContent hidePagination />
      )}
    </OverviewTableSection>
  );
}
