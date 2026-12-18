import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getDashboard } from './services';
import type { DashboardFilters } from './types';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  detail: (filters: DashboardFilters) => [...dashboardKeys.all, filters] as const
};

export const dashboardQueryOptions = (filters: DashboardFilters) =>
  queryOptions({
    queryKey: dashboardKeys.detail(filters),
    queryFn: () => getDashboard(filters),
    // Đổi kỳ thì giữ số cũ trên màn hình tới khi có số mới, không nháy về khung rỗng
    placeholderData: keepPreviousData,
    // Số liệu tổng quan đổi chậm; backend cũng giữ doanh thu POS 5 phút
    staleTime: 60_000
  });
