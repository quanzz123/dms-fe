import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { announcementsQueryOptions, announcementSummaryQueryOptions } from '../api/queries';
import type { Announcement, AnnouncementFilters, Page } from '../api/types';
import type { NotificationsSearch } from '../schemas/search';
import { getAnnouncementColumns } from './announcement-columns';
import { AnnouncementDetailPanel } from './announcement-detail-panel';
import { AnnouncementsToolbar, type AnnouncementToolbarFilters } from './announcements-toolbar';
import { ListError } from '@/components/list-error';
import { useAnnouncementActions } from './use-announcement-actions';

const DEFAULT_PER_PAGE = 10;
const EMPTY: Page<Announcement> = {
  items: [],
  meta: { total: 0, limit: DEFAULT_PER_PAGE, offset: 0 }
};

interface AnnouncementsTableProps {
  search: NotificationsSearch;
  onEdit: (id: number) => void;
  onCreate: () => void;
}

export function AnnouncementsTable({ search, onEdit, onCreate }: AnnouncementsTableProps) {
  const navigate = useNavigate({ from: '/notifications/announcements' });
  const page = search.page ?? 1;
  const perPage = search.perPage ?? DEFAULT_PER_PAGE;

  const filters: AnnouncementToolbarFilters = {
    search: search.search,
    status: search.status,
    audience: search.audience,
    from: search.from,
    to: search.to
  };
  const params: AnnouncementFilters = {
    ...filters,
    limit: perPage,
    offset: (page - 1) * perPage
  };

  // Đổi bộ lọc thì quay về trang 1
  const handleFiltersChange = (next: AnnouncementToolbarFilters) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        page: undefined,
        search: next.search,
        status: next.status,
        audience: next.audience,
        from: next.from,
        to: next.to
      })
    });
  };

  const listQuery = useQuery(announcementsQueryOptions(params));
  const summaryQuery = useQuery(announcementSummaryQueryOptions());
  const { request, dialog } = useAnnouncementActions(onEdit);
  const hasFilters = Object.values(filters).some((value) => value !== undefined);

  if (listQuery.isError) {
    return (
      <ListError title='Không thể tải danh sách thông báo' onRetry={() => listQuery.refetch()} />
    );
  }

  const summary = summaryQuery.data;
  return (
    <>
      <AnnouncementsTableContent
        data={listQuery.data ?? EMPTY}
        isLoading={listQuery.isPending}
        onAction={request}
        emptyMessage={
          hasFilters ? (
            'Không có thông báo nào khớp bộ lọc.'
          ) : (
            <div className='flex flex-col items-center gap-2 py-6'>
              <span className='font-medium'>Chưa có thông báo nội bộ nào</span>
              <button
                type='button'
                className='text-primary text-sm hover:underline'
                onClick={onCreate}
              >
                Soạn thông báo đầu tiên
              </button>
            </div>
          )
        }
      >
        <AnnouncementsToolbar
          filters={filters}
          onChange={handleFiltersChange}
          counts={
            summary
              ? { draft: summary.draft, scheduled: summary.scheduled, sent: summary.sent }
              : undefined
          }
        />
      </AnnouncementsTableContent>
      {dialog}
    </>
  );
}

interface AnnouncementsTableContentProps {
  data: Page<Announcement>;
  isLoading: boolean;
  onAction: ReturnType<typeof useAnnouncementActions>['request'];
  emptyMessage: React.ReactNode;
  children: React.ReactNode;
}

function AnnouncementsTableContent({
  data,
  isLoading,
  onAction,
  emptyMessage,
  children
}: AnnouncementsTableContentProps) {
  const columns = useMemo(() => getAnnouncementColumns(onAction), [onAction]);
  const { expandedId, toggle } = useExpandedRow(data.items.map((item) => item.id));
  const { table } = useDataTable({
    data: data.items,
    columns,
    pageCount: Math.max(1, Math.ceil(data.meta.total / data.meta.limit)),
    getRowId: (item) => String(item.id),
    shallow: false,
    debounceMs: 400
  });

  return (
    <DataTable
      isLoading={isLoading}
      table={table}
      totalRows={data.meta.total}
      emptyMessage={emptyMessage}
      onRowClick={(row) => toggle(row.original.id)}
      renderSubComponent={({ row }) =>
        expandedId === row.original.id ? (
          <AnnouncementDetailPanel item={row.original} onAction={onAction} />
        ) : null
      }
    >
      <div className='flex w-full flex-col gap-3'>{children}</div>
    </DataTable>
  );
}
