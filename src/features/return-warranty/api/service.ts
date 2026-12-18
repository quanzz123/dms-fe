import { apiClient } from '@/lib/api-client';
import { USER_ROLE } from '@/constants';
import type {
  ReturnRequestDetail,
  ReturnRequestFilters,
  ReturnRequestListResponse,
  SenderUserOption,
  UpdateReturnRequestPayload
} from './types';

// Danh sách yêu cầu trả hàng / bảo hành
export async function getReturnRequests(
  filters: ReturnRequestFilters = {}
): Promise<ReturnRequestListResponse> {
  return apiClient<ReturnRequestListResponse>({
    method: 'GET',
    url: 'admin/return-requests',
    params: filters
  });
}

// Danh sách người gửi (sale + nhân viên giao hàng) cho bộ lọc toolbar
export async function getSenderOptions(): Promise<SenderUserOption[]> {
  const response = await apiClient<SenderUserOption[] | { items: SenderUserOption[] }>({
    method: 'GET',
    url: '/users/no-pagination',
    params: { role: [USER_ROLE.SALE, USER_ROLE.DRIVER].join(',') }
  });
  return Array.isArray(response) ? response : (response?.items ?? []);
}

// Chi tiết một yêu cầu trả hàng / bảo hành
export async function getReturnRequest(id: number): Promise<ReturnRequestDetail> {
  return apiClient<ReturnRequestDetail>({
    method: 'GET',
    url: `admin/return-requests/${id}`
  });
}

// Cập nhật xử lý một yêu cầu trả hàng / bảo hành
export async function updateReturnRequest(
  id: number,
  data: UpdateReturnRequestPayload
): Promise<ReturnRequestDetail> {
  return apiClient<ReturnRequestDetail>({
    method: 'PUT',
    url: `admin/return-requests/${id}`,
    data
  });
}
