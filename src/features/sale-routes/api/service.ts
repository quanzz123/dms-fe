import { apiClient } from '@/lib/api-client';
import type {
  ApplyVisitLocationResponse,
  ExcelJob,
  ExportRouteDaysPayload,
  ExportRouteDaysResponse,
  SaleEmployeeListResponse,
  SaleEmployeeOption,
  SaleRouteDetail,
  ReviewVisitPayload,
  SalesRouteFilters,
  SaleRouteListResponse,
  SaleRouteSummary,
  SaleRouteSummaryFilters,
  VisitReview,
  VisitReviewLabelsResponse
} from './types';

export async function getSalesRoutes(
  filters: SalesRouteFilters = {}
): Promise<SaleRouteListResponse> {
  return apiClient<SaleRouteListResponse>({
    method: 'GET',
    url: 'admin/route-days',
    params: filters,
    paramsSerializer: { indexes: null }
  });
}

export async function getSalesRouteSummary(
  filters: SaleRouteSummaryFilters = {}
): Promise<SaleRouteSummary> {
  return apiClient<SaleRouteSummary>({
    method: 'GET',
    url: 'admin/route-days/summary',
    params: filters
  });
}

export async function getSalesRouteById(id: string): Promise<SaleRouteDetail> {
  return apiClient<SaleRouteDetail>({
    method: 'GET',
    url: `admin/route-days/${id}`
  });
}

const SALE_EMPLOYEES_PAGE_SIZE = 100;

// Danh sách nhân viên Sale đang hoạt động cho bộ lọc tuyến đi (lấy hết các trang)
export async function getSaleEmployees(): Promise<SaleEmployeeListResponse> {
  const items: SaleEmployeeOption[] = [];
  let offset = 0;

  while (true) {
    const page = await apiClient<SaleEmployeeListResponse>({
      method: 'GET',
      url: '/users',
      params: {
        role: 'sale',
        status: 'active',
        limit: SALE_EMPLOYEES_PAGE_SIZE,
        offset
      }
    });
    const pageItems = page.items ?? [];
    items.push(...pageItems);
    offset += pageItems.length;

    const total = page.meta?.total ?? offset;
    if (pageItems.length === 0 || offset >= total) break;
  }

  return { items };
}

// Danh sách nhãn đánh giá lượt ghé
export async function getVisitReviewLabels(): Promise<VisitReviewLabelsResponse> {
  return apiClient<VisitReviewLabelsResponse>({
    method: 'GET',
    url: 'admin/visits/review-labels'
  });
}

// Đánh giá điểm ghé (visitId là id của lượt ghé)
export async function reviewVisit(
  visitId: number | string,
  payload: ReviewVisitPayload
): Promise<VisitReview> {
  return apiClient<VisitReview>({
    method: 'PUT',
    url: `admin/visits/${visitId}/review`,
    data: payload
  });
}

// Áp dụng vị trí check-in của lượt ghé làm toạ độ khách hàng (visitId là id của lượt ghé)
export async function applyVisitLocation(
  visitId: number | string
): Promise<ApplyVisitLocationResponse> {
  return apiClient<ApplyVisitLocationResponse>({
    method: 'POST',
    url: `admin/visits/${visitId}/apply-location`
  });
}

// Tạo việc xuất Excel tuyến đi, trả về jobId để hỏi trạng thái
export async function createRouteDaysExport(
  payload: ExportRouteDaysPayload
): Promise<ExportRouteDaysResponse> {
  return apiClient<ExportRouteDaysResponse>({
    method: 'POST',
    url: 'admin/excel/route-days',
    data: payload
  });
}

export async function getExcelJob(jobId: string): Promise<ExcelJob> {
  return apiClient<ExcelJob>({ method: 'GET', url: `admin/excel/jobs/${jobId}` });
}
