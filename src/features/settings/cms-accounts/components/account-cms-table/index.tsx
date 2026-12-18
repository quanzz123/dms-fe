import { useEffect, useMemo } from 'react';
import { getCoreRowModel, useReactTable, type PaginationState } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '@/components/icons';
import { currentUserQueryOptions } from '@/features/users/api/queries';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/table/data-table';
import { accountsQueryOptions } from '../../api/queries';
import type { Account, AccountFilters, AccountsResponse } from '../../api/types';
import { getAccountColumns } from './columns';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { AccountDetailPanel } from '../account-detail-panel';

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
const EMPTY_RESPONSE: AccountsResponse = { items: [], meta: { total: 0, offset: 0, limit: 10 } };

interface CmsAccountsTableProps {
  filters: AccountFilters;
  pagination: PaginationState;
  onPaginationChange: React.Dispatch<React.SetStateAction<PaginationState>>;
  onEdit?: (account: Account) => void;
  onToggleStatus?: (account: Account) => void;
  onDelete?: (account: Account) => void;
  // Thanh lọc, đặt trong DataTable để dính đầu trang khi cuộn
  toolbar?: React.ReactNode;
}

export function CmsAccountsTable({
  filters,
  pagination,
  onPaginationChange,
  onEdit,
  onToggleStatus,
  onDelete,
  toolbar
}: CmsAccountsTableProps) {
  const accountsQuery = useQuery(
    accountsQueryOptions({
      ...filters,
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize
    })
  );

  if (accountsQuery.isError) {
    return (
      <div className='flex flex-col gap-4'>
        {toolbar}
        <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
          <Icons.warning className='text-destructive size-6' aria-hidden='true' />
          <div>
            <p className='font-medium'>Không thể tải danh sách tài khoản CMS</p>
            <p className='text-muted-foreground mt-1 text-sm'>
              Vui lòng kiểm tra kết nối và thử lại.
            </p>
          </div>
          <Button variant='outline' size='sm' onClick={() => accountsQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  return (
    <CmsAccountsTableContent
      data={accountsQuery.data ?? EMPTY_RESPONSE}
      isLoading={accountsQuery.isPending}
      pagination={pagination}
      onPaginationChange={onPaginationChange}
      onEdit={onEdit}
      onToggleStatus={onToggleStatus}
      onDelete={onDelete}
      toolbar={toolbar}
    />
  );
}

interface CmsAccountsTableContentProps {
  isLoading?: boolean;
  data: AccountsResponse;
  pagination: PaginationState;
  onPaginationChange: React.Dispatch<React.SetStateAction<PaginationState>>;
  onEdit?: (account: Account) => void;
  onToggleStatus?: (account: Account) => void;
  onDelete?: (account: Account) => void;
  toolbar?: React.ReactNode;
}

function CmsAccountsTableContent({
  isLoading = false,
  data,
  pagination,
  onPaginationChange,
  onEdit,
  onToggleStatus,
  onDelete,
  toolbar
}: CmsAccountsTableContentProps) {
  const currentUserQuery = useQuery(currentUserQueryOptions());
  const currentUserEmail = currentUserQuery.data?.email;

  const columns = useMemo(
    () => getAccountColumns({ currentUserEmail, onEdit, onToggleStatus, onDelete }),
    [currentUserEmail, onEdit, onToggleStatus, onDelete]
  );

  const pageCount = Math.max(1, Math.ceil(data.meta.total / pagination.pageSize));

  // Trang hiện tại vượt quá số trang (vd: xoá dòng cuối của trang cuối, hoặc URL ?page=99) thì lùi về trang cuối
  useEffect(() => {
    if (pagination.pageIndex >= pageCount) {
      onPaginationChange((prev) => ({ ...prev, pageIndex: pageCount - 1 }));
    }
  }, [pagination.pageIndex, pageCount, onPaginationChange]);

  const table = useReactTable({
    data: data.items,
    columns,
    pageCount,
    state: { pagination },
    onPaginationChange,
    manualPagination: true,
    getRowId: (account) => String(account.id),
    getCoreRowModel: getCoreRowModel()
  });

  const accountIds = useMemo(() => data.items.map((account) => account.id), [data.items]);
  const { expandedId, toggle } = useExpandedRow(accountIds);

  return (
    <DataTable
      isLoading={isLoading}
      table={table}
      totalRows={data.meta.total}
      onRowClick={(row) => toggle(row.original.id)}
      renderSubComponent={({ row }) =>
        row.original.id === expandedId ? <AccountDetailPanel account={row.original} /> : null
      }
    >
      {toolbar}
    </DataTable>
  );
}
