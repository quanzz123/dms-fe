import type { ReturnKind, ReturnStatus, UserRole } from '@/constants';

// Vai trò người gửi (tập con của UserRole)
export type SenderRole = Extract<UserRole, 'sale' | 'driver'>;

export interface ReturnRequestCustomer {
  posCustomerId: number;
  name: string;
  code: string;
  phone: string;
}

export interface ReturnRequestSender {
  id: number;
  fullName: string;
  role: SenderRole;
}

// Người gửi cho bộ lọc toolbar (GET users/no-pagination?role=sale,driver)
export interface SenderUserOption {
  id: number;
  fullName: string;
}

export interface ReturnRequestOrder {
  posInvoiceId: number;
  code: string;
}

// Người xử lý yêu cầu (chỉ có ở chi tiết)
export interface ReturnRequestHandler {
  id: number;
  fullName: string;
}

export interface ReturnRequestPhoto {
  mediaId: number;
  url: string;
}

export interface ReturnRequest {
  id: number;
  code: string;
  type: ReturnKind;
  status: ReturnStatus;
  customer: ReturnRequestCustomer;
  sender: ReturnRequestSender;
  order: ReturnRequestOrder | null;
  photos: ReturnRequestPhoto[];
  createdAt: string; // ISO datetime
}

// Chi tiết của GET admin/return-requests/:id
export interface ReturnRequestDetail extends ReturnRequest {
  content: string | null;
  source: string; // ví dụ: delivery_done
  visitId: number | null;
  rejectReason: string | null;
  returnCode: string | null;
  handledBy: ReturnRequestHandler | null;
  handledAt: string | null; // ISO datetime
}

// Query params của GET admin/return-requests
export interface ReturnRequestFilters {
  limit?: number;
  offset?: number;
  status?: ReturnStatus;
  type?: ReturnKind;
  senderUserId?: number;
  search?: string;
  from?: string; // YYYY-MM-DD (giờ Việt Nam), từ ngày tạo, tính cả ngày này
  to?: string; // YYYY-MM-DD (giờ Việt Nam), đến ngày tạo, tính cả ngày này
}

export interface ReturnRequestListResponse {
  items: ReturnRequest[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

// Body của PUT admin/return-requests/:id
export interface UpdateReturnRequestPayload {
  status: ReturnStatus;
  returnCode?: string;
  note?: string;
  reason?: string;
}
