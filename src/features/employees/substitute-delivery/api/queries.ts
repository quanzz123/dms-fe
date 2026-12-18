import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getActiveSales, getDelegations } from './service';
import type { DelegationsParams } from './types';

export const delegationKeys = {
  all: ['delegations'] as const,
  lists: () => [...delegationKeys.all, 'list'] as const,
  list: (params: DelegationsParams) => [...delegationKeys.lists(), params] as const,
  activeSales: () => [...delegationKeys.all, 'active-sales'] as const
};

export const delegationsQueryOptions = (params: DelegationsParams = {}) =>
  queryOptions({
    queryKey: delegationKeys.list(params),
    queryFn: () => getDelegations(params),
    placeholderData: keepPreviousData
  });

export const activeSalesQueryOptions = () =>
  queryOptions({
    queryKey: delegationKeys.activeSales(),
    queryFn: getActiveSales
  });
