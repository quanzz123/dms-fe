import { USER_ROLE } from '@/constants';
import { apiClient } from '@/lib/api-client';
import type {
  DeliveryDetail,
  DeliveryListFilters,
  DeliveryListResponse,
  DeliveryPerson
} from './types';

export async function getAdminDeliveries(
  filters: DeliveryListFilters = {}
): Promise<DeliveryListResponse> {
  return apiClient<DeliveryListResponse>({
    method: 'GET',
    url: 'admin/deliveries',
    params: filters,
    paramsSerializer: { indexes: null }
  });
}

// `posInvoiceId`: id hóa đơn POS của đơn hàng, không phải id bản ghi giao hàng
export async function getAdminDelivery(posInvoiceId: number): Promise<DeliveryDetail> {
  return apiClient<DeliveryDetail>({
    method: 'GET',
    url: `admin/deliveries/orders/${posInvoiceId}`
  });
}

// Admin xác nhận đã giao đơn, trả về chi tiết giao hàng sau khi cập nhật
export async function confirmAdminDelivery(posInvoiceId: number): Promise<DeliveryDetail> {
  return apiClient<DeliveryDetail>({
    method: 'POST',
    url: `admin/deliveries/orders/${posInvoiceId}/pickup`
  });
}

// Danh sách nhân viên giao hàng cho bộ lọc toolbar
export async function getDriverOptions(): Promise<DeliveryPerson[]> {
  const response = await apiClient<DeliveryPerson[] | { items: DeliveryPerson[] }>({
    method: 'GET',
    url: '/users/no-pagination',
    params: { role: USER_ROLE.DRIVER }
  });
  return Array.isArray(response) ? response : (response?.items ?? []);
}
