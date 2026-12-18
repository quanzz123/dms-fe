import { apiClient } from '@/lib/api-client';
import type { Dashboard, DashboardFilters } from './types';

export async function getDashboard(filters: DashboardFilters): Promise<Dashboard> {
  return apiClient<Dashboard>({
    method: 'GET',
    url: 'admin/dashboard',
    params: filters
  });
}
