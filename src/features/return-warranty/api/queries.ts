import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { RETURN_STATUS } from '@/constants';
import { getReturnRequest, getReturnRequests, getSenderOptions } from './service';
import type { ReturnRequestFilters } from './types';

export const returnKeys = {
  all: ['return-warranty'] as const,
  lists: () => [...returnKeys.all, 'list'] as const,
  list: (filters: ReturnRequestFilters) => [...returnKeys.lists(), filters] as const,
  details: () => [...returnKeys.all, 'detail'] as const,
  detail: (id: number) => [...returnKeys.details(), id] as const,
  senders: () => [...returnKeys.all, 'senders'] as const
};

export const senderOptionsQueryOptions = () =>
  queryOptions({
    queryKey: returnKeys.senders(),
    queryFn: getSenderOptions
  });

const PENDING_COUNT_REFETCH_MS = 60_000;

// Số phiếu chờ xử lý hiển thị trên sidebar: chỉ lấy meta.total nên limit 1.
// Key nằm dưới returnKeys.all nên tự làm mới sau mỗi mutation
export const pendingReturnCountQueryOptions = () =>
  queryOptions({
    queryKey: [...returnKeys.all, 'pending-count'] as const,
    queryFn: async () => {
      const response = await getReturnRequests({ status: RETURN_STATUS.PENDING, limit: 1 });
      return response.meta.total;
    },
    refetchInterval: PENDING_COUNT_REFETCH_MS,
    refetchOnWindowFocus: true
  });

export const returnRequestQueryOptions = (id: number) =>
  queryOptions({
    queryKey: returnKeys.detail(id),
    queryFn: () => getReturnRequest(id)
  });

export const returnRequestsQueryOptions = (filters: ReturnRequestFilters = {}) =>
  queryOptions({
    queryKey: returnKeys.list(filters),
    queryFn: () => getReturnRequests(filters),
    placeholderData: keepPreviousData
  });
