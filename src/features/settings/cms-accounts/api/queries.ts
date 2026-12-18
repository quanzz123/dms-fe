import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getAccount, getAccounts } from './service';
import type { AccountFilters } from './types';

export const accountKeys = {
  all: ['settings', 'cms-accounts'] as const,
  lists: () => [...accountKeys.all, 'list'] as const,
  list: (filters: AccountFilters) => [...accountKeys.lists(), filters] as const,
  details: () => [...accountKeys.all, 'detail'] as const,
  detail: (id: number) => [...accountKeys.details(), id] as const
};

export const accountQueryOptions = (id: number) =>
  queryOptions({
    queryKey: accountKeys.detail(id),
    queryFn: () => getAccount(id)
  });

export const accountsQueryOptions = (filters: AccountFilters) =>
  queryOptions({
    queryKey: accountKeys.list(filters),
    queryFn: () => getAccounts(filters),
    placeholderData: keepPreviousData
  });
