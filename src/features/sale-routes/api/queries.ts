import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import {
  getExcelJob,
  getSaleEmployees,
  getSalesRouteById,
  getSalesRouteSummary,
  getSalesRoutes,
  getVisitReviewLabels
} from './service';
import { EXCEL_JOB_POLL_MS, EXCEL_JOB_STATUS } from '../constants';
import type { SalesRouteFilters, SaleRouteSummaryFilters } from './types';

export const salesRouteKeys = {
  all: ['sales-routes'] as const,
  lists: () => [...salesRouteKeys.all, 'list'] as const,
  list: (filters: SalesRouteFilters) => [...salesRouteKeys.lists(), filters] as const,
  summaries: () => [...salesRouteKeys.all, 'summary'] as const,
  summary: (filters: SaleRouteSummaryFilters) => [...salesRouteKeys.summaries(), filters] as const,
  details: () => [...salesRouteKeys.all, 'detail'] as const,
  detail: (id: string) => [...salesRouteKeys.details(), id] as const
};

export const salesRoutesQueryOptions = (filters: SalesRouteFilters = {}) =>
  queryOptions({
    queryKey: salesRouteKeys.list(filters),
    queryFn: () => getSalesRoutes(filters),
    placeholderData: keepPreviousData
  });

export const salesRouteSummaryQueryOptions = (filters: SaleRouteSummaryFilters = {}) =>
  queryOptions({
    queryKey: salesRouteKeys.summary(filters),
    queryFn: () => getSalesRouteSummary(filters),
    placeholderData: keepPreviousData
  });

export const salesRouteByIdOptions = (id: string) =>
  queryOptions({
    queryKey: salesRouteKeys.detail(id),
    queryFn: () => getSalesRouteById(id)
  });

export const saleEmployeesQueryOptions = () =>
  queryOptions({
    queryKey: ['sale-employees-filter'] as const,
    queryFn: getSaleEmployees,
    staleTime: 5 * 60 * 1000,
    select: (data) => data.items ?? []
  });

// Hỏi trạng thái việc xuất Excel cho tới khi done hoặc failed
export const excelJobQueryOptions = (jobId: string | undefined) =>
  queryOptions({
    queryKey: ['excel-job', jobId] as const,
    queryFn: () => getExcelJob(jobId as string),
    enabled: !!jobId,
    refetchInterval: (query) => {
      // Dừng khi xong, thất bại hoặc hỏi lỗi (người dùng bấm "Thử lại" để hỏi tiếp)
      const status = query.state.data?.status;
      return status === EXCEL_JOB_STATUS.DONE ||
        status === EXCEL_JOB_STATUS.FAILED ||
        query.state.status === 'error'
        ? false
        : EXCEL_JOB_POLL_MS;
    }
  });

export const visitReviewLabelsQueryOptions = () =>
  queryOptions({
    queryKey: ['visit-review-labels'] as const,
    queryFn: getVisitReviewLabels,
    staleTime: 5 * 60 * 1000,
    select: (data) => data.items ?? []
  });
