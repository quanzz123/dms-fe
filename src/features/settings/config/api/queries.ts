import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getOperationConfig, getOperationConfigHistory } from './service';
import type { OperationConfigHistoryFilters } from './types';

export const configKeys = {
  all: ['settings', 'config'] as const,
  operation: () => [...configKeys.all, 'operation'] as const,
  histories: () => [...configKeys.all, 'history'] as const,
  history: (filters: OperationConfigHistoryFilters) => [...configKeys.histories(), filters] as const
};

export const operationConfigQueryOptions = () =>
  queryOptions({
    queryKey: configKeys.operation(),
    queryFn: getOperationConfig
  });

export const operationConfigHistoryQueryOptions = (filters: OperationConfigHistoryFilters = {}) =>
  queryOptions({
    queryKey: configKeys.history(filters),
    queryFn: () => getOperationConfigHistory(filters),
    placeholderData: keepPreviousData
  });
