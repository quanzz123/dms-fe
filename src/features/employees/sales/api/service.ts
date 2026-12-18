import { apiClient } from '@/lib/api-client';
import { toEmployeeListParams } from '@/features/employees/shared/utils';
import type { EmployeeListFilterParams } from '@/features/employees/shared/api/types';
import type {
  CustomerTransferPayload,
  CustomerTransferResult,
  DelegationScope,
  DelegationScopeFilters,
  KpiPeriodFilters,
  KpiPeriodListResponse,
  SalesEmployee,
  SalesEmployeeKpiList,
  SalesEmployeeListResponse,
  SetBulkSalesKpiTargetsPayload,
  SetSalesKpiTargetsPayload,
  TransferRouteFilters,
  TransferRouteListResponse,
  VisitReviewFilters,
  VisitReviewListResponse,
  VisitReviewSummary,
  VisitReviewSummaryFilters
} from './types';

export async function getSalesEmployees(
  filters: EmployeeListFilterParams
): Promise<SalesEmployeeListResponse> {
  const params = toEmployeeListParams(filters);
  const { items, meta } = await apiClient<SalesEmployeeKpiList>({
    method: 'GET',
    url: '/users/sales',
    params
  });

  return {
    data: items,
    total: meta.total,
    totals: meta.totals,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.max(1, Math.ceil(meta.total / filters.pageSize))
  };
}

export async function getSalesEmployeeById(id: string): Promise<SalesEmployee> {
  return apiClient<SalesEmployee>({ method: 'GET', url: `/users/${id}` });
}

export async function getVisitReviews(
  filters: VisitReviewFilters
): Promise<VisitReviewListResponse> {
  return apiClient<VisitReviewListResponse>({
    method: 'GET',
    url: 'admin/visits/reviews',
    params: filters
  });
}

export async function getVisitReviewSummary(
  filters: VisitReviewSummaryFilters
): Promise<VisitReviewSummary> {
  return apiClient<VisitReviewSummary>({
    method: 'GET',
    url: 'admin/visits/reviews/summary',
    params: filters
  });
}

// Phạm vi (số khách hàng, số tuyến) của nhân viên vắng mặt, vd: admin/delegations/scope?absentUserId=7
export async function getDelegationScope(filters: DelegationScopeFilters): Promise<DelegationScope> {
  return apiClient<DelegationScope>({
    method: 'GET',
    url: 'admin/delegations/scope',
    params: filters
  });
}

// Các tuyến của nhân viên sale cần chuyển, vd: admin/routes?limit=20&offset=0&saleUserId=3
export async function getTransferRoutes(
  filters: TransferRouteFilters
): Promise<TransferRouteListResponse> {
  return apiClient<TransferRouteListResponse>({
    method: 'GET',
    url: 'admin/routes',
    params: filters
  });
}

// Chuyển toàn bộ tuyến và khách của nhân viên sale này sang nhân viên sale khác
export async function transferCustomers(
  payload: CustomerTransferPayload
): Promise<CustomerTransferResult> {
  return apiClient<CustomerTransferResult>({
    method: 'POST',
    url: 'admin/customer-transfers',
    data: payload
  });
}

// id là ID nhân viên sale (vd: admin/kpi/sales/7)
export async function getSalesKpi(
  id: string,
  filters: KpiPeriodFilters = {}
): Promise<KpiPeriodListResponse> {
  return apiClient<KpiPeriodListResponse>({
    method: 'GET',
    url: `admin/kpi/sales/${id}`,
    params: filters
  });
}

// id là ID nhân viên sale (vd: admin/kpi/sales/8/targets)
export async function setSalesKpiTargets(
  id: string,
  payload: SetSalesKpiTargetsPayload
): Promise<void> {
  return apiClient<void>({
    method: 'PUT',
    url: `admin/kpi/sales/${id}/targets`,
    data: payload
  });
}

// Đặt mục tiêu cho nhiều nhân viên sale trong một request
export async function setBulkSalesKpiTargets(
  payload: SetBulkSalesKpiTargetsPayload
): Promise<void> {
  return apiClient<void>({
    method: 'PUT',
    url: 'admin/kpi/sales/targets',
    data: payload
  });
}
