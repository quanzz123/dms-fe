import { apiClient } from '@/lib/api-client';
import type {
  CreateDelegationPayload,
  Delegation,
  DelegationsParams,
  DelegationsResponse,
  DelegationUser,
  UpdateDelegationPayload
} from './types';

export async function getDelegations(params: DelegationsParams = {}): Promise<DelegationsResponse> {
  const { page = 1, pageSize = 20, absentUserId, status, search, fromDate, toDate } = params;
  return apiClient<DelegationsResponse>({
    method: 'GET',
    url: '/admin/delegations',
    params: {
      limit: pageSize,
      offset: (page - 1) * pageSize,
      absentUserId,
      status,
      search,
      fromDate,
      toDate
    },
    paramsSerializer: { indexes: null }
  });
}

export async function createDelegation(data: CreateDelegationPayload): Promise<Delegation> {
  return apiClient<Delegation>({
    method: 'POST',
    url: '/admin/delegations',
    data
  });
}

export async function updateDelegation(
  id: number,
  data: UpdateDelegationPayload
): Promise<Delegation> {
  return apiClient<Delegation>({
    method: 'PUT',
    url: `/admin/delegations/${id}`,
    data
  });
}

export async function cancelDelegation(id: number): Promise<Delegation> {
  return apiClient<Delegation>({
    method: 'PUT',
    url: `/admin/delegations/${id}/cancel`
  });
}

// Kết thúc sớm một lệnh giao thay đang hiệu lực
export async function endEarlyDelegation(id: number): Promise<Delegation> {
  return apiClient<Delegation>({
    method: 'PUT',
    url: `/admin/delegations/${id}/end-early`
  });
}

// Mặc định BE chỉ trả user đang hoạt động nên không cần truyền status
export async function getActiveSales(): Promise<DelegationUser[]> {
  const response = await apiClient<DelegationUser[] | { items: DelegationUser[] }>({
    method: 'GET',
    url: '/users/no-pagination',
    params: { role: 'sale' }
  });
  return Array.isArray(response) ? response : (response?.items ?? []);
}
