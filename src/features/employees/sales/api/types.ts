import type {
  RouteRecurrence,
  RouteScheduleType,
  USER_ROLE,
  VisitReviewRating
} from '@/constants';
import type { EmployeeStatus, PeriodType } from '@/features/employees/shared/constants';

export type EmployeeRole = typeof USER_ROLE.SALE;

export type KpiPeriodType = PeriodType;

// Response của GET /users/:id
export interface SalesEmployee {
  id: number;
  role: EmployeeRole;
  fullName: string;
  phoneNumber: string | null;
  email: string;
  status: EmployeeStatus;
  lastLoginAt: string | null; // ISO 8601, null nếu chưa đăng nhập
  hasPassword: boolean; // false nếu chưa được cấp mật khẩu ngẫu nhiên
  createdAt: string;
  updatedAt: string;
}

// Một dòng của GET /users/sales: thông tin sale kèm KPI của kỳ được lọc
export interface SalesEmployeeKpi {
  sale: {
    id: number;
    fullName: string;
    phoneNumber: string | null;
    email: string;
    status: EmployeeStatus;
    hasPassword: boolean; // false nếu chưa được cấp mật khẩu
  };
  period: KpiPeriod;
  revenueTarget: number | null; // null nếu chưa đặt mục tiêu
  netRevenue: number;
  achievedPercent: number | null; // null nếu chưa đặt mục tiêu
  visits: number;
  visitTarget: number | null;
  newCustomers: number;
  newCustomerTarget: number | null;
  reviewedCount: number; // Số lượt ghé đã được đánh giá
  goodCount: number; // Số lượt đánh giá tốt
  goodRate: number; // Tỷ lệ (%) đánh giá tốt
}

// Tổng KPI của toàn bộ nhân viên thoả bộ lọc (không chỉ trang hiện tại)
export interface SalesEmployeeKpiTotals {
  revenueTarget: number | null; // null nếu chưa ai đặt mục tiêu (giả định, chưa xác nhận với backend)
  netRevenue: number;
  visits: number;
  visitTarget: number | null;
  newCustomers: number;
  newCustomerTarget: number | null;
}

export interface SalesEmployeeKpiList {
  items: SalesEmployeeKpi[];
  meta: {
    total: number;
    offset: number;
    limit: number;
    totals: SalesEmployeeKpiTotals;
  };
}

export interface SalesEmployeeListResponse {
  data: SalesEmployeeKpi[];
  total: number;
  totals: SalesEmployeeKpiTotals;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Response của GET admin/visits/reviews
export interface VisitReviewFilters {
  saleUserId: number; // ID nhân viên sale được đánh giá
  rating?: VisitReviewRating; // Lọc theo mức đánh giá
  limit?: number;
  offset?: number;
}

export interface VisitReviewLabel {
  code: string; // Mã nhãn (vd: visit_too_short)
  name: string; // Tên hiển thị của nhãn
}

// Response của GET admin/visits/reviews/summary
export interface VisitReviewSummaryFilters {
  saleUserId: number; // ID nhân viên sale
}

export interface VisitReviewRatingSummary {
  rating: VisitReviewRating; // Mức đánh giá
  count: number; // Số lượt đánh giá ở mức này
  rate: number; // Tỷ lệ (%) trên số lượt đã đánh giá
}

export interface VisitReviewSummary {
  sale: {
    id: number;
    fullName: string;
  };
  visitCount: number; // Tổng số lượt ghé
  reviewedCount: number; // Số lượt đã đánh giá
  reviewedRate: number; // Tỷ lệ (%) đã đánh giá trên tổng lượt ghé
  ratings: VisitReviewRatingSummary[];
}

export interface VisitReviewDetail {
  rating: VisitReviewRating; // Mức đánh giá: good | ok | needs_work
  labels: VisitReviewLabel[]; // Nhãn đánh giá
  note: string; // Nhận xét
  reviewedBy: {
    id: number;
    fullName: string;
  };
  reviewedAt: string; // Thời điểm đánh giá (ISO 8601)
}

export interface VisitReview {
  id: number;
  date: string; // Ngày đi tuyến (yyyy-MM-dd)
  checkInAt: string; // ISO 8601
  checkOutAt: string; // ISO 8601
  route: {
    routeDayId: number;
    name: string;
  };
  customer: {
    posCustomerId: number;
    name: string;
  };
  review: VisitReviewDetail;
}

export interface VisitReviewListResponse {
  items: VisitReview[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

// Tham số của GET admin/delegations/scope
export interface DelegationScopeFilters {
  absentUserId: number; // ID nhân viên sale vắng mặt cần chuyển tuyến
}


export interface DelegationScope {
  customerCount: number; // Số khách hàng phụ trách
  routeCount: number; // Số tuyến phụ trách
}

// Tham số của GET admin/routes: các tuyến của một nhân viên sale, dùng để xem tuyến cần chuyển
export interface TransferRouteFilters {
  saleUserId: number; // ID nhân viên sale đang phụ trách tuyến
  limit?: number;
  offset?: number;
}

export interface TransferRoute {
  id: number;
  name: string;
  scheduleType: RouteScheduleType;
  recurrence: RouteRecurrence | null; // Chỉ có khi scheduleType = recurring
  weekdays: number[] | null;
  monthDays: number[] | null;
  startsOn: string | null; // YYYY-MM-DD
  endsOn: string | null; // YYYY-MM-DD
  customerCount: number;
  updatedAt: string; // ISO
}

export interface TransferRouteListResponse {
  items: TransferRoute[];
  meta: { total: number; limit: number; offset: number };
}

// Body của POST admin/customer-transfers
export interface CustomerTransferPayload {
  fromUserId: number; // Nhân viên sale hiện tại
  toUserId: number; // Nhân viên sale nhận tuyến
}

export interface CustomerTransferRoute {
  routeId: number;
  oldName: string; // Tên tuyến trước khi chuyển
  newName: string; // Tên tuyến sau khi chuyển
}

export interface CustomerTransferResult {
  customerCount: number; // Số khách đã chuyển
  routeCount: number; // Số tuyến đã chuyển
  routes: CustomerTransferRoute[];
}

// Body của PUT admin/kpi/sales/:id/targets
export interface SetSalesKpiTargetsPayload {
  effectiveMonth: string; // Tháng áp dụng, định dạng yyyy-MM
  revenueTarget: number; // Mục tiêu doanh thu (VND)
  visitTarget?: number | null; // Mục tiêu số lượt ghé, không bắt buộc
  newCustomerTarget?: number | null; // Mục tiêu khách hàng mới, không bắt buộc
}

// Body của PUT admin/kpi/sales/targets (đặt mục tiêu cho nhiều nhân viên)
export interface SetBulkSalesKpiTargetsPayload extends SetSalesKpiTargetsPayload {
  saleUserIds: number[]; // Danh sách ID nhân viên sale
}

// Tham số lọc danh sách KPI theo kỳ
export interface KpiPeriodFilters {
  period?: KpiPeriodType; // Loại kỳ: 'month' | 'quarter' | 'year'
  year?: number;
  month?: number;
  quarter?: number;
  limit?: number;
  offset?: number;
}

// Kỳ của một dòng KPI
export interface KpiPeriod {
  type: KpiPeriodType; // 'month' | 'quarter' | 'year'
  year: number;
  month: number;
  quarter: number;
  from: string; // Ngày bắt đầu kỳ (yyyy-MM-dd)
  to: string; // Ngày kết thúc kỳ (yyyy-MM-dd)
  label: string; // Nhãn hiển thị (vd: Quý 4/2026)
}

// Một dòng KPI theo kỳ trong tab KPI
export interface KpiPeriodItem {
  period: KpiPeriod;
  locked: boolean; // Kỳ đã khóa, không chỉnh sửa
  revenueTarget: number | null; // Mục tiêu doanh thu (VND), null nếu chưa đặt
  netRevenue: number; // Doanh thu thuần (VND)
  achievedPercent: number | null; // % đạt KPI doanh thu, null nếu chưa đặt mục tiêu
  visits: number; // Số lượt ghé đã thực hiện
  visitTarget: number | null; // Mục tiêu số lượt ghé, null nếu chưa đặt
  newCustomers: number; // Số khách hàng mới đạt được
  newCustomerTarget: number | null; // Mục tiêu khách hàng mới, null nếu chưa đặt
}

export interface KpiPeriodListResponse {
  items: KpiPeriodItem[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}
