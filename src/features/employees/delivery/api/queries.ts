import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getDeliveryEmployeeById, getDeliveryEmployees } from './service';
import type { EmployeeListFilterParams } from '../../shared/api/types';
import type { DeliveryEmployee } from './types';

export type { DeliveryEmployee };

export const deliveryEmployeeKeys = {
  all: ['delivery-employees'] as const,
  lists: () => [...deliveryEmployeeKeys.all, 'list'] as const,
  list: (params: EmployeeListFilterParams) => [...deliveryEmployeeKeys.lists(), params] as const,
  details: () => [...deliveryEmployeeKeys.all, 'detail'] as const,
  detail: (id: string) => [...deliveryEmployeeKeys.details(), id] as const
};

export const deliveryEmployeesQueryOptions = (params: EmployeeListFilterParams) =>
  queryOptions({
    queryKey: deliveryEmployeeKeys.list(params),
    queryFn: () => getDeliveryEmployees(params),
    placeholderData: keepPreviousData
  });

export const deliveryEmployeeByIdOptions = (id: string) =>
  queryOptions({
    queryKey: deliveryEmployeeKeys.detail(id),
    queryFn: () => getDeliveryEmployeeById(id),
    enabled: !!id
  });
