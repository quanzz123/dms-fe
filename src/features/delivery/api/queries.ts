import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getAdminDeliveries, getAdminDelivery, getDriverOptions } from './services';
import type { DeliveryListFilters } from './types';

export const deliveryKeys = {
  all: ['deliveries'] as const,
  lists: () => [...deliveryKeys.all, 'list'] as const,
  list: (filters: DeliveryListFilters) => [...deliveryKeys.lists(), filters] as const,
  details: () => [...deliveryKeys.all, 'detail'] as const,
  detail: (id: number) => [...deliveryKeys.details(), id] as const,
  drivers: () => [...deliveryKeys.all, 'drivers'] as const
};

export const deliveriesQueryOptions = (filters: DeliveryListFilters = {}) =>
  queryOptions({
    queryKey: deliveryKeys.list(filters),
    queryFn: () => getAdminDeliveries(filters),
    placeholderData: keepPreviousData
  });

export const deliveryDetailQueryOptions = (id: number) =>
  queryOptions({
    queryKey: deliveryKeys.detail(id),
    queryFn: () => getAdminDelivery(id)
  });

export const driverOptionsQueryOptions = () =>
  queryOptions({
    queryKey: deliveryKeys.drivers(),
    queryFn: getDriverOptions
  });
