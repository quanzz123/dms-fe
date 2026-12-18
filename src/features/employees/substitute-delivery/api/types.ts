import type { DelegationStatus } from '@/constants';
import type { PaginationMeta } from '@/features/customers/api/types';

export interface DelegationUser {
  id: number;
  fullName: string;
}

export interface DelegationScope {
  customerCount: number | null;
  routeCount: number | null;
}

export interface Delegation {
  id: number;
  // Người nghỉ (được giao thay)
  absentUser: DelegationUser;
  // Người giao thay
  substituteUser: DelegationUser;
  // Người tạo lệnh giao thay
  createdBy: DelegationUser | null;
  // Phạm vi được giao thay
  scope: DelegationScope | null;
  // Dạng YYYY-MM-DD
  fromDate: string;
  toDate: string;
  note: string | null;
  status: DelegationStatus;
  // Quyền thao tác do BE tính theo trạng thái hiện tại
  canEdit: boolean;
  canCancel: boolean;
  canEndEarly: boolean;
  // true: chỉ sửa được Đến ngày (từ hôm nay trở đi) và Ghi chú; khoá Sale nghỉ, Sale thay và Từ ngày.
  // Lần giao đã kết thúc sớm cũng không đổi được Đến ngày. false: lần giao Sắp tới, sửa đủ mọi trường
  editLimited: boolean;
  // Kết thúc sớm
  endedEarly: boolean;
  // Ngày kết thúc ban đầu (YYYY-MM-DD), null khi chưa kết thúc sớm
  originalToDate: string | null;
  endedEarlyAt: string | null;
  endedEarlyBy: DelegationUser | null;
  endReason: string | null;
  // null khi chưa bị huỷ
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDelegationPayload {
  absentUserId: number;
  substituteUserId: number;
  // Dạng YYYY-MM-DD
  fromDate: string;
  toDate: string;
  note?: string;
}

export interface UpdateDelegationPayload {
  absentUserId: number;
  substituteUserId: number;
  // Dạng YYYY-MM-DD
  fromDate: string;
  toDate: string;
  note?: string;
}

export interface DelegationsParams {
  page?: number;
  pageSize?: number;
  absentUserId?: number;
  // Bỏ trống để lấy tất cả trạng thái
  status?: DelegationStatus;
  search?: string;
  // Dạng YYYY-MM-DD
  fromDate?: string;
  toDate?: string;
}

export type DelegationsResponse = {
  items: Delegation[];
  meta: PaginationMeta;
};
