import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCoreRowModel, useReactTable, type PaginationState } from '@tanstack/react-table';
import { DetailActions } from '@/components/detail/detail-panel';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/table/data-table';
import { salesKpiQueryOptions } from '../../../api/queries';
import type { KpiPeriodItem, SalesEmployee } from '../../../api/types';
import { SalesEmployeeKpiDialog } from '../../sales-employee-kpi-dialog';
import { KpiToolbar, type ToolbarFilter } from '../kpi-toolbar';
import { getKpiColumns } from './kpi-columns';

const EMPTY_ITEMS: KpiPeriodItem[] = [];
const DEFAULT_PAGE_SIZE = 10;

interface KpiTabProps {
  employee: SalesEmployee;
  filter: ToolbarFilter;
  onFilterChange: (filter: ToolbarFilter) => void;
}

export function KpiTab({ employee, filter, onFilterChange }: KpiTabProps) {
  const { periodType, year } = filter;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE
  });

  // Đổi loại kỳ hoặc năm thì quay về trang đầu
  useEffect(() => {
    setPagination((prev) => (prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }));
  }, [periodType, year]);

  const { data, isPending, isError, refetch } = useQuery(
    salesKpiQueryOptions(String(employee.id), {
      period: periodType,
      year,
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize
    })
  );

  const columns = useMemo(() => getKpiColumns(periodType), [periodType]);
  const items = data?.items ?? EMPTY_ITEMS;
  const total = data?.meta.total ?? 0;

  const table = useReactTable({
    data: items,
    columns,
    getRowId: (item) => item.period.label,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    rowCount: total,
    state: { pagination },
    onPaginationChange: setPagination
  });

  return (
    <div className='flex flex-col gap-4'>
      <KpiToolbar filter={filter} onFilterChange={onFilterChange} />

      <div>
        {isError ? (
          <div className='flex flex-col items-center gap-2 py-8 text-sm'>
            <p className='text-destructive'>Không thể tải lịch sử KPI.</p>
            <Button variant='outline' size='sm' onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable table={table} totalRows={total} fitContent isLoading={isPending} />
        )}
      </div>

      {/* Nút thao tác ở cuối tab, canh phải */}
      <DetailActions>
        <Button onClick={() => setDialogOpen(true)}>
          <Icons.edit aria-hidden='true' />
          Đổi mục tiêu
        </Button>
      </DetailActions>

      <SalesEmployeeKpiDialog employee={employee} open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
