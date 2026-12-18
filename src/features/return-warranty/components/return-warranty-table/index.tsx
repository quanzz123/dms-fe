import { useMemo } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useDataTable } from '@/hooks/use-data-table';
import { DataTable } from '@/components/ui/table/data-table';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { returnRequestsQueryOptions, senderOptionsQueryOptions } from '../../api/queries';
import type { ReturnRequestFilters, ReturnRequestListResponse } from '../../api/types';
import type { ReturnSearch } from '../../schemas/search';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { ReturnDetailPanel } from '../return-detail-panel';
import { ReturnToolbar, type ReturnToolbarFilters } from '../return-toolbar';
import { getReturnColumns } from './columns';

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
const EMPTY_RESPONSE: ReturnRequestListResponse = {
  items: [],
  meta: { total: 0, offset: 0, limit: 10 }
};

export function ReturnWarrantyTable() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as Partial<ReturnSearch>;
  const page = search.page ?? 1;
  const perPage = search.perPage ?? 10;

  // Bộ lọc nằm trên URL: ?search=&status=&type=&senderUserId=&dateFrom=&dateTo=
  const filters: ReturnToolbarFilters = {
    searchString: search.search,
    status: search.status,
    returnKind: search.type,
    sendById: search.senderUserId != null ? String(search.senderUserId) : undefined,
    dateFrom: search.dateFrom,
    dateTo: search.dateTo
  };

  const params: ReturnRequestFilters = {
    status: filters.status,
    type: filters.returnKind,
    senderUserId: filters.sendById ? Number(filters.sendById) : undefined,
    search: filters.searchString,
    from: filters.dateFrom,
    to: filters.dateTo,
    limit: perPage,
    offset: (page - 1) * perPage
  };

  // Đổi bộ lọc thì quay về trang 1
  const handleFiltersChange = (next: ReturnToolbarFilters) => {
    void (navigate as any)({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        page: 1,
        search: next.searchString,
        status: next.status,
        type: next.returnKind,
        senderUserId: next.sendById ? Number(next.sendById) : undefined,
        dateFrom: next.dateFrom,
        dateTo: next.dateTo
      })
    });
  };

  const returnsQuery = useQuery(returnRequestsQueryOptions(params));
  const sendersQuery = useQuery(senderOptionsQueryOptions());
  const senderOptions = useMemo(
    () => (sendersQuery.data ?? []).map((user) => ({ id: String(user.id), name: user.fullName })),
    [sendersQuery.data]
  );

  if (returnsQuery.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='text-destructive size-6' aria-hidden='true' />
        <div>
          <p className='font-medium'>Không thể tải danh sách phiếu</p>
          <p className='text-muted-foreground mt-1 text-sm'>
            Vui lòng kiểm tra kết nối và thử lại.
          </p>
        </div>
        <Button variant='outline' size='sm' onClick={() => returnsQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <ReturnWarrantyTableContent
      data={returnsQuery.data ?? EMPTY_RESPONSE}
      isLoading={returnsQuery.isPending}
    >
      <ReturnToolbar
        filters={filters}
        onFiltersChange={handleFiltersChange}
        senderOptions={senderOptions}
      />
    </ReturnWarrantyTableContent>
  );
}

interface ReturnWarrantyTableContentProps {
  isLoading?: boolean;
  data: ReturnRequestListResponse;
  children: React.ReactNode;
}

function ReturnWarrantyTableContent({
  isLoading = false,
  data,
  children
}: ReturnWarrantyTableContentProps) {
  const columns = useMemo(() => getReturnColumns(), []);
  const { expandedId, toggle } = useExpandedRow(data.items.map((item) => item.id));

  // Phân trang (page, perPage) đồng bộ với URL qua useDataTable
  const { table } = useDataTable({
    data: data.items,
    columns,
    pageCount: Math.max(1, Math.ceil(data.meta.total / data.meta.limit)),
    getRowId: (item) => String(item.id),
    shallow: false,
    debounceMs: 400
  });

  return (
    <>
      <DataTable
        isLoading={isLoading}
        table={table}
        totalRows={data.meta.total}
        onRowClick={(row) => toggle(row.original.id)}
        renderSubComponent={({ row }) =>
          expandedId === row.original.id ? (
            <ReturnDetailPanel item={row.original} onDone={() => toggle(row.original.id)} />
          ) : null
        }
      >
        <div className='flex w-full flex-col gap-3'>{children}</div>
      </DataTable>
    </>
  );
}
