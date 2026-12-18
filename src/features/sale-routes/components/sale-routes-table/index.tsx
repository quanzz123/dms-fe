import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/table/data-table';
import { Icons } from '@/components/icons';
import { useDataTable } from '@/hooks/use-data-table';
import { salesRouteSummaryQueryOptions, salesRoutesQueryOptions } from '../../api/queries';
import type { ApiRouteStatus, SaleRouteListItem, SaleRouteSummary } from '../../api/types';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { parseSortingState } from '@/lib/parsers';
import { SaleRouteDetailPanel } from '../sale-route-detail';
import { salesRouteColumns } from './columns';
import { SaleRouteMetrics } from '../sale-route-metrics';
import { SaleRouteToolbar } from '../sale-route-toolbar';

// id cột -> tên field backend cho `orderBy`
const SORT_FIELD_BY_COLUMN: Record<string, string> = { routeDate: 'routeDate' };

export function SaleRoutesTable() {
  const search = useSearch({ strict: false }) as Record<string, unknown>;
  const page = (search.page as number) ?? 1;
  const perPage = (search.perPage as number) ?? 10;
  const searchTerm = search.search as string | undefined;
  const status = search.status as ApiRouteStatus | undefined;
  const from = search.from as string | undefined;
  const to = search.to as string | undefined;
  const saleUserId = search.saleUserId as string | undefined;

  const filters = { search: searchTerm, status, from, to, saleUserId };

  // `sort` trên URL là JSON của useDataTable; API nhận một giá trị `field.asc|desc`, nên chỉ lấy sort đầu tiên có map
  const orderBy = parseSortingState(search.sort as string | undefined).flatMap(({ id, desc }) => {
    const field = SORT_FIELD_BY_COLUMN[id];
    return field ? [`${field}.${desc ? 'desc' : 'asc'}`] : [];
  })[0];

  const query = useQuery(
    salesRoutesQueryOptions({
      limit: perPage,
      offset: (page - 1) * perPage,
      orderBy,
      ...filters
    })
  );
  const summaryQuery = useQuery(salesRouteSummaryQueryOptions(filters));

  if (query.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='text-destructive size-6' />
        <p className='font-medium'>Không thể tải danh sách tuyến đi</p>
        <Button variant='outline' size='sm' onClick={() => query.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  const items = Array.isArray(query.data?.items) ? query.data.items : [];
  const total = typeof query.data?.meta?.total === 'number' ? query.data.meta.total : items.length;

  return (
    <SaleRoutesTableContent
      data={items}
      total={total}
      perPage={perPage}
      summary={summaryQuery.data}
      isLoading={query.isPending}
    />
  );
}

function SaleRoutesTableContent({
  data,
  total,
  perPage,
  summary,
  isLoading = false
}: {
  isLoading?: boolean;
  data: SaleRouteListItem[];
  total: number;
  perPage: number;
  summary?: SaleRouteSummary;
}) {
  const safeData = Array.isArray(data) ? data : [];
  const safePerPage = Math.max(1, perPage || 10);
  const pageCount = Math.max(1, Math.ceil((total || 0) / safePerPage));

  const { expandedId, toggle } = useExpandedRow(safeData.map((item) => item.id));
  const { table } = useDataTable({
    data: safeData,
    columns: salesRouteColumns,
    pageCount,
    shallow: false,
    debounceMs: 400,
    initialState: { columnPinning: { right: ['actions'] } }
  });

  return (
    <div className='flex flex-1 flex-col gap-4'>
      <SaleRouteMetrics data={summary} />
      <div className='flex flex-1 flex-col'>
        <DataTable
          table={table}
          isLoading={isLoading}
          onRowClick={(row) => toggle(row.original.id)}
          renderSubComponent={({ row }) =>
            expandedId === row.original.id ? (
              <SaleRouteDetailPanel routeId={String(row.original.id)} />
            ) : null
          }
        >
          <SaleRouteToolbar />
        </DataTable>
      </div>
    </div>
  );
}
