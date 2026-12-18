import { useState } from 'react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/table/data-table';
import { customerVisitsOptions } from '../../../../../api/queries';
import type { CustomerVisit } from '../../../../../api/types';
import { OverviewTableSection } from '../overview-table-section';
import { recentVisitColumns } from './columns';
import { RecentVisitsDialog } from './recent-visits-dialog';

const PAGE_SIZE = 5;
const EMPTY_ITEMS: CustomerVisit[] = [];

export function RecentVisitsTable({ customerId }: { customerId: string }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data, isError } = useQuery(customerVisitsOptions(customerId, { limit: PAGE_SIZE }));

  const items = data?.items ?? EMPTY_ITEMS;
  const total = data?.meta.total ?? 0;
  const table = useReactTable({
    data: items,
    columns: recentVisitColumns,
    getRowId: (visit) => String(visit.id),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <OverviewTableSection
      title='Lượt ghé gần đây'
      action={
        items.length < total && (
          <Button variant='ghost' size='sm' onClick={() => setDialogOpen(true)}>
            Xem thêm
          </Button>
        )
      }
    >
      {isError ? (
        <div className='text-muted-foreground flex min-h-24 items-center justify-center rounded-lg border bg-card text-sm'>
          Không tải được danh sách lượt ghé.
        </div>
      ) : (
        <DataTable table={table} fitContent hidePagination />
      )}
      <RecentVisitsDialog customerId={customerId} open={dialogOpen} onOpenChange={setDialogOpen} />
    </OverviewTableSection>
  );
}
