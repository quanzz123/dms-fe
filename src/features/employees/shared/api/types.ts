import type { EmployeeStatus, KpiAchievement, PeriodType } from '../constants';

// Bộ lọc dùng chung của toolbar danh sách nhân viên (kinh doanh + giao hàng)
export interface EmployeesToolbarFilters {
  keyword?: string;
  status?: EmployeeStatus | 'all';
  achievement?: KpiAchievement; // Chỉ dùng cho nhân viên kinh doanh; không có là lấy tất cả
  hasPassword?: boolean; // Chỉ dùng cho nhân viên kinh doanh; không có là lấy tất cả
  periodType: PeriodType;
  periodValue: string;
  // Khoảng ngày YYYY-MM-DD (giờ Việt Nam, tính cả hai đầu); không dùng chung với kỳ (period)
  from?: string;
  to?: string;
}

export interface ChangeEmployeePasswordPayload {
  password: string;
}

// Response của POST /users/:id/issue-password
export interface IssuePasswordResponse {
  temporaryPassword: string;
}

export interface PosSyncSummary {
  fetched: number;
  created: number;
  updated: number;
  unchanged: number;
  ignored: number;
  deactivated: number;
  deleted: number;
  conflicts: number;
  rolesSeen: Record<string, number>;
}

export interface PosSyncReconcile {
  at: string;
  ok: boolean;
  durationMs: number;
  summary: PosSyncSummary;
}

export interface PosSyncWebhook {
  at: string;
  module: string;
  type: string;
  result: string;
}

export interface PosSyncStatus {
  configured: boolean;
  host: string;
  missing: string[];
  mappedRoles: Record<string, string>;
  // Backend giữ trong bộ nhớ, reset khi restart nên có thể null
  lastReconcile: PosSyncReconcile | null;
  lastWebhook: PosSyncWebhook | null;
  note?: string;
}

// Bộ lọc + phân trang của danh sách nhân viên, lấy từ URL
export interface EmployeeListFilterParams extends EmployeesToolbarFilters {
  page: number;
  pageSize: number;
}

// Query của GET /users/sales và GET /users/drivers
export interface EmployeeListParams {
  limit: number;
  offset: number;
  // Kỳ thống kê; bỏ trống khi lọc theo khoảng ngày (from/to), vì hai kiểu lọc không dùng chung
  period?: PeriodType;
  year?: number;
  month?: number; // Chỉ khi period = 'month'
  quarter?: number; // Chỉ khi period = 'quarter' (1-4)
  from?: string; // YYYY-MM-DD, giờ Việt Nam, tính cả ngày này
  to?: string; // YYYY-MM-DD, giờ Việt Nam, tính cả ngày này
  search?: string;
  status?: EmployeeStatus;
  achievement?: KpiAchievement; // Chỉ GET /users/sales; meta.total là số nhân viên thoả lọc
  hasPassword?: boolean; // Chỉ GET /users/sales; true: đã cấp mật khẩu, false: chưa cấp
}
