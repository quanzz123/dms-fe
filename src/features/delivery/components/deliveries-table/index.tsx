import { formatVnd } from '@/shared/utils';
import { useMemo } from 'react';
import {
  getCoreRowModel,
  useReactTable,
  type PaginationState,
  type Updater
} from '@tanstack/react-table';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '@/components/ui/table/data-table';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { deliveriesQueryOptions } from '../../api/queries';
import type { DeliveryListFilters, DeliveryListResponse } from '../../api/types';
import type { DeliverySearch, DeliveryToolbarFilters } from '../../schemas/search';
import { DeliveryOrderDetailPanel } from '../delivery-order-detail';
import { getDeliveryColumns } from './columns';
import { DeliveriesToolbar } from '../deliveries-toolbar';

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
const EMPTY_RESPONSE: DeliveryListResponse = {
  items: [],
  meta: { total: 0, offset: 0, limit: 10, totalAmount: 0 }
};

type SearchPatch = Partial<DeliverySearch>;
type SearchRecord = Record<string, unknown>;
type DeliveryNavigate = (opts: {
  search: (prev: SearchRecord) => SearchRecord;
  replace?: boolean;
}) => Promise<void> | void;

export function DeliveriesTable() {
  const search = useSearch({ strict: false }) as DeliverySearch;
  const navigate = useNavigate() as DeliveryNavigate;

  const filters: DeliveryToolbarFilters = {
    search: search.search,
    status: search.status,
    orderStatus: search.orderStatus,
    employeeId: search.employeeId,
    dateFrom: search.dateFrom,
    dateTo: search.dateTo,
    area: search.area
  };

  const pagination: PaginationState = {
    pageIndex: search.page - 1,
    pageSize: search.perPage
  };

  const params: DeliveryListFilters = {
    limit: search.perPage,
    offset: (search.page - 1) * search.perPage,
    search: search.search,
    status: search.status,
    orderStatus: search.orderStatus,
    driverUserId: search.employeeId,
    from: search.dateFrom,
    to: search.dateTo,
    area: search.area
  };

  const deliveriesQuery = useQuery(deliveriesQueryOptions(params));

  // Ghi lại tham số lên URL; `resetPage` đưa về trang 1 khi đổi bộ lọc
  const updateSearch = (patch: SearchPatch, resetPage = true) => {
    void navigate({
      search: (prev: SearchRecord) => ({
        ...prev,
        ...patch,
        ...(resetPage && { page: 1 })
      }),
      replace: true
    });
  };

  const handleFiltersChange = (next: DeliveryToolbarFilters) => {
    updateSearch({
      search: next.search,
      status: next.status,
      orderStatus: next.orderStatus,
      employeeId: next.employeeId,
      dateFrom: next.dateFrom,
      dateTo: next.dateTo,
      area: next.area
    });
  };

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    updateSearch({ page: next.pageIndex + 1, perPage: next.pageSize }, false);
  };

  if (deliveriesQuery.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='text-destructive size-6' aria-hidden='true' />
        <div>
          <p className='font-medium'>Không thể tải danh sách đơn giao hàng</p>
          <p className='text-muted-foreground mt-1 text-sm'>
            Vui lòng kiểm tra kết nối và thử lại.
          </p>
        </div>
        <Button variant='outline' size='sm' onClick={() => deliveriesQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <DeliveriesTableContent

      key={search.expanded}
      data={deliveriesQuery.data ?? EMPTY_RESPONSE}
      isLoading={deliveriesQuery.isPending}
      initialExpandedId={search.expanded}
      filters={filters}
      pagination={pagination}
      onFiltersChange={handleFiltersChange}
      onPaginationChange={handlePaginationChange}
    />
  );
}

interface DeliveriesTableContentProps {
  isLoading?: boolean;
  data: DeliveryListResponse;
  initialExpandedId?: number;
  filters: DeliveryToolbarFilters;
  pagination: PaginationState;
  onFiltersChange: (filters: DeliveryToolbarFilters) => void;
  onPaginationChange: (updater: Updater<PaginationState>) => void;
}

function DeliveriesTableContent({
  isLoading = false,
  data,
  initialExpandedId,
  filters,
  pagination,
  onFiltersChange,
  onPaginationChange
}: DeliveriesTableContentProps) {
  const { expandedId, toggle } = useExpandedRow(
    data.items.map((item) => item.posInvoiceId),
    initialExpandedId
  );
  const columns = useMemo(() => getDeliveryColumns(), []);
  const pageCount = Math.max(1, Math.ceil(data.meta.total / pagination.pageSize));

  const table = useReactTable({
    data: data.items,
    columns,
    pageCount,
    state: { pagination },
    onPaginationChange,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <>
      <DataTable
        isLoading={isLoading}
        table={table}
        totalRows={data.meta.total}
        summaryRow={{ orderNumber: 'Tổng cộng', codAmount: formatVnd(data.meta.totalAmount) }}
        onRowClick={(row) => toggle(row.original.posInvoiceId)}
        renderSubComponent={({ row }) =>
          expandedId === row.original.posInvoiceId ? (
            <DeliveryOrderDetailPanel posInvoiceId={row.original.posInvoiceId} />
          ) : null
        }
      >
        <DeliveriesToolbar filters={filters} onFiltersChange={onFiltersChange} />
      </DataTable>
    </>
  );
}
