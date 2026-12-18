import { useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import type { PaginationState } from '@tanstack/react-table';
import type { Account, AccountFilters, AccountStatus } from './api/types';
import { AccountDeleteDialog } from './components/account-delete-dialog';
import { AccountStatusDialog } from './components/account-status-dialog';
import { CmsAccountEditDialog } from './components/cms-account-edit-dialog';
import { CmsAccountsTable } from './components/account-cms-table';
import { CmsAccountsToolbar } from './components/cms-accounts-toolbar';

const DEFAULT_PAGE_SIZE = 10;

// Bộ lọc + phân trang lưu trên URL (search params của route /settings/accounts);
// giá trị mặc định (status=all, page=1, perPage=10) không ghi lên URL.
function useCmsAccountsUrlState() {
  const search = useSearch({ strict: false }) as {
    keyword?: string;
    status?: AccountStatus;
    page?: number;
    perPage?: number;
  };
  const navigate = useNavigate({ from: '/settings/accounts' });

  const filters: AccountFilters = { searchString: search.keyword, status: search.status };
  const pagination: PaginationState = {
    pageIndex: (search.page ?? 1) - 1,
    pageSize: search.perPage ?? DEFAULT_PAGE_SIZE
  };

  const setFilters = (next: AccountFilters) => {
    void navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        keyword: next.searchString || undefined,
        status: next.status,
        // Đổi bộ lọc thì quay về trang 1
        page: undefined
      })
    });
  };

  const setPagination: React.Dispatch<React.SetStateAction<PaginationState>> = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    void navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        page: next.pageIndex === 0 ? undefined : next.pageIndex + 1,
        perPage: next.pageSize === DEFAULT_PAGE_SIZE ? undefined : next.pageSize
      })
    });
  };

  return { filters, pagination, setFilters, setPagination };
}

export function CmsAccountsTab() {
  const { filters, pagination, setFilters, setPagination } = useCmsAccountsUrlState();
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [statusAccount, setStatusAccount] = useState<Account | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-4'>
      <CmsAccountsTable
        toolbar={<CmsAccountsToolbar filters={filters} onFiltersChange={setFilters} />}
        filters={filters}
        pagination={pagination}
        onPaginationChange={setPagination}
        onEdit={setEditingAccount}
        onToggleStatus={setStatusAccount}
        onDelete={setDeletingAccount}
      />
      {deletingAccount && (
        <AccountDeleteDialog
          key={deletingAccount.id}
          account={deletingAccount}
          open
          onOpenChange={(open) => !open && setDeletingAccount(null)}
        />
      )}
      {statusAccount && (
        <AccountStatusDialog
          key={statusAccount.id}
          account={statusAccount}
          open
          onOpenChange={(open) => !open && setStatusAccount(null)}
        />
      )}
      {editingAccount && (
        <CmsAccountEditDialog
          key={editingAccount.id}
          account={editingAccount}
          open
          onOpenChange={(open) => !open && setEditingAccount(null)}
        />
      )}
    </div>
  );
}
