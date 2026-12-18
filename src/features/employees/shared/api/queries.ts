import { queryOptions } from '@tanstack/react-query';
import { getPosSyncStatus } from './service';

export const posSyncKeys = {
  all: ['pos-sync'] as const,
  status: () => [...posSyncKeys.all, 'status'] as const
};

export const posSyncStatusQueryOptions = () =>
  queryOptions({
    queryKey: posSyncKeys.status(),
    queryFn: getPosSyncStatus
  });
