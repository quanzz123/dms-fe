import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { DataTable } from '@/components/ui/table/data-table';
import { STOP_STATUS } from '@/constants';
import { operationConfigQueryOptions } from '@/features/settings/config/api/queries';
import type { SaleRouteStop } from '../api/types';
import { getRouteStopColumns } from './sale-route-detail/columns';
import { StopDetailSheet } from './stop-detail-sheet';

export function StopsTable({
  stops,
  saleName,
  routeDate,
  emptyMessage = 'Chưa có dữ liệu điểm ghé cho tuyến này'
}: {
  stops: SaleRouteStop[];
  saleName?: string | null;
  routeDate?: string;
  emptyMessage?: string;
}) {
  const [selectedStop, setSelectedStop] = useState<SaleRouteStop | null>(null);

  const { data: operationConfig } = useQuery(operationConfigQueryOptions());
  const maxAccuracyM = operationConfig?.maxAccuracyM;
  const columns = useMemo(() => getRouteStopColumns(maxAccuracyM), [maxAccuracyM]);

  const table = useReactTable({
    data: stops,
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  if (stops.length === 0) {
    return (
      <div className='flex h-36 flex-col items-center justify-center rounded-lg border bg-card text-xs text-muted-foreground'>
        <Icons.mapPin className='size-6 text-muted-foreground/50 mb-2' />
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      <DataTable
        table={table}
        fitContent
        hidePagination
        onRowClick={(row) => {
          // Điểm chưa ghé, đang ghé hoặc không ghé chưa có dữ liệu chi tiết nên không mở sheet
          const { status } = row.original;
          if (
            status === STOP_STATUS.NOT_VISITED ||
            status === STOP_STATUS.VISITING ||
            status === STOP_STATUS.SKIPPED
          ) {
            return;
          }
          setSelectedStop(row.original);
        }}
      />
      <StopDetailSheet
        stop={selectedStop}
        open={!!selectedStop}
        saleName={saleName}
        routeDate={routeDate}
        totalStops={stops.length}
        onOpenChange={(open) => {
          if (!open) setSelectedStop(null);
        }}
      />
    </>
  );
}
