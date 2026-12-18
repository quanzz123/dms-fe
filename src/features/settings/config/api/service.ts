import { apiClient } from '@/lib/api-client';
import type {
  OperationConfig,
  OperationConfigHistoryFilters,
  OperationConfigHistoryListResponse,
  UpdateOperationConfigPayload
} from './types';

export async function getOperationConfig(): Promise<OperationConfig> {
  return apiClient<OperationConfig>({ method: 'GET', url: 'admin/settings/visits' });
}

export async function getOperationConfigHistory(
  filters: OperationConfigHistoryFilters = {}
): Promise<OperationConfigHistoryListResponse> {
  return apiClient<OperationConfigHistoryListResponse>({
    method: 'GET',
    url: 'admin/settings/history',
    params: filters
  });
}

export async function updateOperationConfig(
  data: UpdateOperationConfigPayload
): Promise<OperationConfig> {
  return apiClient<OperationConfig>({ method: 'PUT', url: 'admin/settings/visits', data });
}
