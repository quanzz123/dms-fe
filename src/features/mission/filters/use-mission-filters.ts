import { useMemo } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { senderOptionsQueryOptions } from '@/features/return-warranty/api/queries';
import type { MissionSearch, MissionToolbarFilters } from '../schemas/search';

type SearchRecord = Record<string, unknown>;
type MissionNavigate = (opts: {
  search: (prev: SearchRecord) => SearchRecord;
  replace?: boolean;
}) => Promise<void> | void;

// Bộ lọc và phân trang của cả hai danh sách nhiệm vụ, lấy từ URL: ?search=&type=&status=&assignee=&assigneeRole=&dateFrom=&dateTo=
export function useMissionFilters() {
  const navigate = useNavigate() as MissionNavigate;
  const search = useSearch({ strict: false }) as Partial<MissionSearch>;
  const page = search.page ?? 1;
  const perPage = search.perPage ?? 10;

  const filters: MissionToolbarFilters = {
    search: search.search,
    type: search.type,
    status: search.status,
    assignee: search.assignee,
    assigneeRole: search.assigneeRole,
    dateFrom: search.dateFrom,
    dateTo: search.dateTo
  };

  // Đổi bộ lọc thì quay về trang 1
  const handleFiltersChange = (next: MissionToolbarFilters) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        page: 1,
        search: next.search,
        type: next.type,
        status: next.status,
        assignee: next.assignee,
        assigneeRole: next.assigneeRole,
        dateFrom: next.dateFrom,
        dateTo: next.dateTo
      }),
      replace: true
    });
  };

  // Người nhận là nhân viên (sale + giao hàng), dùng lại danh sách của return-warranty
  const assigneesQuery = useQuery(senderOptionsQueryOptions());
  const assigneeOptions = useMemo(
    () => (assigneesQuery.data ?? []).map((user) => ({ id: String(user.id), name: user.fullName })),
    [assigneesQuery.data]
  );

  return { filters, page, perPage, handleFiltersChange, assigneeOptions };
}
