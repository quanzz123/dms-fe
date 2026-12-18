import type { EmployeeStatus } from '@/features/employees/shared/constants';

export type DeliveryEmployeeStatus = EmployeeStatus;

// Response của GET /users/:id
export interface DeliveryEmployee {
  id: number;
  fullName: string;
  phoneNumber: string | null;
  email: string;
  status: DeliveryEmployeeStatus;
  lastLoginAt: string | null; // ISO 8601, null nếu chưa đăng nhập
  hasPassword: boolean; // false nếu chưa được cấp mật khẩu ngẫu nhiên
  createdAt: string;
  updatedAt: string;
}

// Một dòng của GET /users/drivers
export interface DeliveryEmployeeStats {
  driver: {
    id: number;
    fullName: string;
    phoneNumber: string | null;
    email: string;
    status: DeliveryEmployeeStatus;
  };
  takenOrders: number | null; // Đã nhận
  deliveredAttempts: number | null; // Đã giao
  failedAttempts: number | null; // Giao thất bại
  heldOrders: number | null; // Đang giữ
  successRate: number | null; // Tỷ lệ thành công,
}

// Tổng của toàn bộ nhân viên giao hàng thoả bộ lọc (không chỉ trang hiện tại)
export interface DeliveryEmployeeTotals {
  takenOrders: number | null;
  deliveredAttempts: number | null;
  failedAttempts: number | null;
  heldOrders: number | null;
}

export interface DeliveryEmployeeStatsList {
  items: DeliveryEmployeeStats[];
  meta: {
    total: number;
    offset: number;
    limit: number;
    totals: DeliveryEmployeeTotals;
  };
}

export interface DeliveryEmployeeListResponse {
  data: DeliveryEmployeeStats[];
  total: number;
  totals: DeliveryEmployeeTotals;
  page: number;
  pageSize: number;
  totalPages: number;
}
