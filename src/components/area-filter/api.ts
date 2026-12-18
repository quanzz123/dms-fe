import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

// Khu vực = quận/huyện kèm tỉnh/thành, dùng cho bộ lọc theo khu vực
export interface Area {
  districtId: number;
  districtName: string;
  districtCode: string;
  provinceId: number;
  provinceName: string;
  provinceCode: string;
  fullName: string;
}

export interface AreasParams {
  search?: string;
  limit?: number;
  offset?: number;
}

export interface AreasResponse {
  items: Area[];
  meta: { total: number; limit: number; offset: number };
}

export async function getAreas(filters: AreasParams = {}): Promise<AreasResponse> {
  const { limit = 50, offset = 0, search } = filters;
  return apiClient<AreasResponse>({
    method: 'GET',
    url: '/areas',
    params: { limit, offset, search }
  });
}

export const areasQueryOptions = (filters: AreasParams = {}) =>
  queryOptions({
    queryKey: ['areas', filters] as const,
    queryFn: () => getAreas(filters),
    placeholderData: keepPreviousData
  });
