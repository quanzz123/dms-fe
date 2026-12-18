import { useMemo } from 'react';
import {
  getCoreRowModel,
  useReactTable,
  type OnChangeFn,
  type PaginationState,
  type SortingState
} from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { DataTable } from '@/components/ui/table/data-table';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { customersQueryOptions } from '../../api/queries';
import type { CustomersResponse } from '../../api/types';
import { parseSortingState } from '@/lib/parsers';
import { CUSTOMER_SORT_FIELD } from '../../constants';
import { CustomerToolbar, type CustomerToolbarFilters } from '../customer-toolbar';
import { CustomerDetailPanel } from '../customer-detail';
import { getCustomerColumns } from './columns';

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
const EMPTY_RESPONSE: CustomersResponse = { items: [], meta: { total: 0, offset: 0, limit: 10 } };

const customersRouteApi = getRouteApi('/_dashboard/customers/');

export function CustomersTable() {
  // Bộ lọc và phân trang nằm trên URL, nên reload hoặc chia sẻ link vẫn giữ nguyên
  const search = customersRouteApi.useSearch();
  const navigate = customersRouteApi.useNavigate();

  const filters: CustomerToolbarFilters = {
    search: search.search,
    saleUserId: search.saleUserId,
    area: search.area,
    committedGroupId: search.committedGroupId
  };
  const pagination: PaginationState = {
    pageIndex: search.page - 1,
    pageSize: search.pageSize
  };

  // Sort nằm trên URL (param `sort`, JSON như useDataTable); gửi API thành nhiều `orderBy=<trường>.asc|desc`
  const sorting = useMemo<SortingState>(
    () => parseSortingState(search.sort, Object.keys(CUSTOMER_SORT_FIELD)),
    [search.sort]
  );
  const orderBy = sorting.flatMap(({ id, desc }) => {
    const field = CUSTOMER_SORT_FIELD[id as keyof typeof CUSTOMER_SORT_FIELD];
    return field ? [`${field}.${desc ? 'desc' : 'asc'}`] : [];
  });

  const customersQuery = useQuery(
    customersQueryOptions({
      search: search.search,
      saleUserId: search.saleUserId,
      area: search.area,
      committedGroupId: search.committedGroupId,
      ...(orderBy.length > 0 && { orderBy }),
      page: search.page,
      pageSize: search.pageSize
    })
  );

  if (customersQuery.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='text-destructive size-6' aria-hidden='true' />
        <div>
          <p className='font-medium'>Không thể tải danh sách khách hàng</p>
          <p className='text-muted-foreground mt-1 text-sm'>
            Vui lòng kiểm tra kết nối và thử lại.
          </p>
        </div>
        <Button variant='outline' size='sm' onClick={() => customersQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <CustomersTableContent
      data={customersQuery.data ?? EMPTY_RESPONSE}
      isLoading={customersQuery.isPending}
      initialExpandedId={search.expanded}
      pagination={pagination}
      filters={filters}
      sorting={sorting}
      onSortingChange={(updater) => {
        const next = typeof updater === 'function' ? updater(sorting) : updater;
        // Đổi cách sắp xếp thì quay về trang 1; id cột ở đây không phải key của Customer nên không dùng serializeSortingState (cùng là JSON.stringify)
        void navigate({
          search: (prev) => ({
            ...prev,
            sort: next.length > 0 ? JSON.stringify(next) : undefined,
            page: 1
          })
        });
      }}
      onPaginationChange={(updater) => {
        const next = typeof updater === 'function' ? updater(pagination) : updater;
        void navigate({
          search: (prev) => ({ ...prev, page: next.pageIndex + 1, pageSize: next.pageSize })
        });
      }}
      onFiltersChange={(next) => {
        // Đổi bộ lọc thì quay về trang 1
        void navigate({
          search: {
            search: next.search,
            saleUserId: next.saleUserId,
            area: next.area,
            committedGroupId: next.committedGroupId,
            sort: search.sort,
            page: 1,
            pageSize: search.pageSize
          }
        });
      }}
    />
  );
}

interface CustomersTableContentProps {
  isLoading?: boolean;
  data: CustomersResponse;
  initialExpandedId?: number;
  pagination: PaginationState;
  filters: CustomerToolbarFilters;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  onPaginationChange: React.Dispatch<React.SetStateAction<PaginationState>>;
  onFiltersChange: (filters: CustomerToolbarFilters) => void;
}

function CustomersTableContent({
  isLoading = false,
  data,
  initialExpandedId,
  pagination,
  filters,
  sorting,
  onSortingChange,
  onPaginationChange,
  onFiltersChange
}: CustomersTableContentProps) {
  const { expandedId, toggle } = useExpandedRow(
    data.items.map((item) => item.posCustomerId),
    initialExpandedId
  );
  const columns = useMemo(() => getCustomerColumns(), []);

  const table = useReactTable({
    data: data.items,
    columns,
    pageCount: Math.max(1, Math.ceil(data.meta.total / data.meta.limit)),
    initialState: { columnPinning: { right: ['actions'] } },
    state: { pagination, sorting },
    onPaginationChange,
    onSortingChange,
    manualPagination: true,
    manualSorting: true,
    enableSortingRemoval: true,
    getRowId: (customer) => String(customer.posCustomerId),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <DataTable
      isLoading={isLoading}
      table={table}
      totalRows={data.meta.total}
      onRowClick={(row) => toggle(row.original.posCustomerId)}
      renderSubComponent={({ row }) =>
        expandedId === row.original.posCustomerId ? (
          <CustomerDetailPanel customerId={String(row.original.posCustomerId)} />
        ) : null
      }
    >
      <CustomerToolbar filters={filters} onFiltersChange={onFiltersChange} />
    </DataTable>
  );
}
