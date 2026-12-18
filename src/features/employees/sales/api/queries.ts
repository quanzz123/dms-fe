import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import {
  getDelegationScope,
  getSalesEmployeeById,
  getSalesKpi,
  getSalesEmployees,
  getTransferRoutes,
  getVisitReviews,
  getVisitReviewSummary
} from './service';
import type {
  KpiPeriodFilters,
  TransferRouteFilters,
  VisitReviewFilters,
  VisitReviewSummaryFilters
} from './types';
import type { EmployeeListFilterParams } from '../../shared/api/types';

export const salesEmployeeKeys = {
  all: ['sales-employees'] as const,
  lists: () => [...salesEmployeeKeys.all, 'list'] as const,
  list: (params: EmployeeListFilterParams) => [...salesEmployeeKeys.lists(), params] as const,
  kpis: (employeeId: string, filters: KpiPeriodFilters) =>
    [...salesEmployeeKeys.all, 'kpi', employeeId, filters] as const,
  details: () => [...salesEmployeeKeys.all, 'detail'] as const,
  detail: (id: string) => [...salesEmployeeKeys.details(), id] as const,
  reviews: (filters: VisitReviewFilters) =>
    [...salesEmployeeKeys.all, 'visit-reviews', filters] as const,
  reviewSummary: (filters: VisitReviewSummaryFilters) =>
    [...salesEmployeeKeys.all, 'visit-review-summary', filters] as const,
  delegationScope: (absentUserId: number) =>
    [...salesEmployeeKeys.all, 'delegation-scope', absentUserId] as const,
  transferRoutes: (filters: TransferRouteFilters) =>
    [...salesEmployeeKeys.all, 'transfer-routes', filters] as const
};

// Số tuyến, số khách của nhân viên cần chuyển tuyến; chỉ gọi khi đã chọn nhân viên
export const delegationScopeQueryOptions = (absentUserId?: number) =>
  queryOptions({
    queryKey: salesEmployeeKeys.delegationScope(absentUserId ?? 0),
    queryFn: () => getDelegationScope({ absentUserId: absentUserId as number }),
    enabled: absentUserId !== undefined
  });

// Tuyến của nhân viên cần chuyển; chỉ gọi khi đã chọn nhân viên (saleUserId hợp lệ)
export const transferRoutesQueryOptions = (filters: TransferRouteFilters) =>
  queryOptions({
    queryKey: salesEmployeeKeys.transferRoutes(filters),
    queryFn: () => getTransferRoutes(filters),
    enabled: Number.isFinite(filters.saleUserId),
    placeholderData: keepPreviousData
  });

export const salesEmployeesQueryOptions = (params: EmployeeListFilterParams) =>
  queryOptions({
    queryKey: salesEmployeeKeys.list(params),
    queryFn: () => getSalesEmployees(params),
    placeholderData: keepPreviousData
  });

export const salesEmployeeByIdOptions = (id: string) =>
  queryOptions({
    queryKey: salesEmployeeKeys.detail(id),
    queryFn: () => getSalesEmployeeById(id),
    enabled: !!id
  });

export const visitReviewsQueryOptions = (filters: VisitReviewFilters) =>
  queryOptions({
    queryKey: salesEmployeeKeys.reviews(filters),
    queryFn: () => getVisitReviews(filters),
    placeholderData: keepPreviousData
  });

export const visitReviewSummaryQueryOptions = (filters: VisitReviewSummaryFilters) =>
  queryOptions({
    queryKey: salesEmployeeKeys.reviewSummary(filters),
    queryFn: () => getVisitReviewSummary(filters),
    enabled: Number.isFinite(filters.saleUserId)
  });

export const salesKpiQueryOptions = (employeeId: string, filters: KpiPeriodFilters = {}) =>
  queryOptions({
    queryKey: salesEmployeeKeys.kpis(employeeId, filters),
    queryFn: () => getSalesKpi(employeeId, filters),
    enabled: !!employeeId,
    placeholderData: keepPreviousData
  });
