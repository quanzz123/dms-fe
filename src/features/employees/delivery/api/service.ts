import { apiClient } from '@/lib/api-client';
import { toEmployeeListParams } from '@/features/employees/shared/utils';
import type { EmployeeListFilterParams } from '@/features/employees/shared/api/types';
import type {
  DeliveryEmployee,
  DeliveryEmployeeStatsList,
  DeliveryEmployeeListResponse
} from './types';

export async function getDeliveryEmployees(
  filters: EmployeeListFilterParams
): Promise<DeliveryEmployeeListResponse> {
  const params = toEmployeeListParams(filters);
  const { items, meta } = await apiClient<DeliveryEmployeeStatsList>({
    method: 'GET',
    url: '/users/drivers',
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

export async function getDeliveryEmployeeById(id: string): Promise<DeliveryEmployee> {
  return apiClient<DeliveryEmployee>({ method: 'GET', url: `/users/${id}` });
}
