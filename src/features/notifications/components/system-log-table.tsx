import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { systemNotificationsQueryOptions } from '../api/queries';
import type { Page, SystemLogFilters, SystemNotification } from '../api/types';
import { SYSTEM_LOG_DEFAULT_DAYS } from '../constants';
import type { NotificationsSearch } from '../schemas/search';
import { defaultLogRange } from '../utils';
import { ListError } from '@/components/list-error';
import { getSystemLogColumns } from './system-log-columns';
import { SystemLogDetailPanel } from './system-log-detail-panel';
import { SystemLogToolbar, type SystemLogToolbarFilters } from './system-log-toolbar';

const DEFAULT_PER_PAGE = 20;
const EMPTY: Page<SystemNotification> = {
  items: [],
  meta: { total: 0, limit: DEFAULT_PER_PAGE, offset: 0 }
};

// Nhật ký thông báo hệ thống của mọi nhân viên, chỉ xem (GET admin/notifications)
export function SystemLogTable({ search }: { search: NotificationsSearch }) {
  const navigate = useNavigate({ from: '/notifications/system' });
  const page = search.page ?? 1;
  const perPage = search.perPage ?? DEFAULT_PER_PAGE;
  const range =
    search.from && search.to
      ? { from: search.from, to: search.to }
      : defaultLogRange(SYSTEM_LOG_DEFAULT_DAYS);

  const filters: SystemLogToolbarFilters = {
    search: search.search,
    type: search.type,
    pushStatus: search.pushStatus,
    userId: search.userId,
    read: search.read,
    from: search.from,
    to: search.to
  };
  const params: SystemLogFilters = {
    ...filters,
    ...range,
    limit: perPage,
    offset: (page - 1) * perPage
  };

  const handleFiltersChange = (next: SystemLogToolbarFilters) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        page: undefined,
        search: next.search,
        type: next.type,
        pushStatus: next.pushStatus,
        userId: next.userId,
        read: next.read,
        from: next.from,
        to: next.to
      })
    });
  };

  const logQuery = useQuery(systemNotificationsQueryOptions(params));
  if (logQuery.isError) {
    return <ListError title='Không thể tải nhật ký thông báo' onRetry={() => logQuery.refetch()} />;
  }

  return (
    <SystemLogTableContent
      data={logQuery.data ?? EMPTY}
      isLoading={logQuery.isPending}
      perPage={perPage}
    >
      <SystemLogToolbar filters={filters} range={range} onChange={handleFiltersChange} />
    </SystemLogTableContent>
  );
}

function SystemLogTableContent({
  data,
  isLoading,
  perPage,
  children
}: {
  data: Page<SystemNotification>;
  isLoading: boolean;
  perPage: number;
  children: React.ReactNode;
}) {
  const columns = useMemo(() => getSystemLogColumns(), []);
  const { expandedId, toggle } = useExpandedRow(data.items.map((item) => item.id));
  const { table } = useDataTable({
    data: data.items,
    columns,
    pageCount: Math.max(1, Math.ceil(data.meta.total / (data.meta.limit || perPage))),
    getRowId: (item) => String(item.id),
    initialState: { pagination: { pageIndex: 0, pageSize: perPage } },
    shallow: false,
    debounceMs: 400
  });

  return (
    <DataTable
      isLoading={isLoading}
      table={table}
      totalRows={data.meta.total}
      emptyMessage='Không có thông báo hệ thống nào trong khoảng này.'
      onRowClick={(row) => toggle(row.original.id)}
      renderSubComponent={({ row }) =>
        expandedId === row.original.id ? <SystemLogDetailPanel item={row.original} /> : null
      }
    >
      <div className='flex w-full flex-col gap-3'>{children}</div>
    </DataTable>
  );
}
