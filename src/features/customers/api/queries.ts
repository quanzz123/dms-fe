import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import {
  getCommittedRevenueGroups,
  getCustomerById,
  getCustomerLocationHistory,
  getCustomerNotes,
  getCustomerOverdueInvoices,
  getCustomerRoutes,
  getCustomerVisits,
  getCustomers,
  getSaleOptions
} from './service';
import type {
  CustomerFilterPrams,
  CustomerLocationHistoryParams,
  CustomerNotesParams,
  CustomerOverdueInvoicesParams,
  CustomerVisitsParams
} from './types';

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (filters: CustomerFilterPrams) => [...customerKeys.lists(), filters] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
  saleOptions: () => [...customerKeys.all, 'sale-options'] as const,
  committedGroupOptions: () => [...customerKeys.all, 'committed-group-options'] as const
};

export const customerLocationHistoryOptions = (
  id: string,
  filters: CustomerLocationHistoryParams = {}
) =>
  queryOptions({
    queryKey: [...customerKeys.detail(id), 'location-history', filters] as const,
    queryFn: () => getCustomerLocationHistory(id, filters)
  });

export const customerOverdueInvoicesOptions = (
  id: string,
  filters: CustomerOverdueInvoicesParams = {}
) =>
  queryOptions({
    queryKey: [...customerKeys.detail(id), 'overdue-invoices', filters] as const,
    queryFn: () => getCustomerOverdueInvoices(id, filters)
  });

export const customerNotesOptions = (id: string, filters: CustomerNotesParams = {}) =>
  queryOptions({
    queryKey: [...customerKeys.detail(id), 'notes', filters] as const,
    queryFn: () => getCustomerNotes(id, filters),
    placeholderData: keepPreviousData
  });

export const customerVisitsOptions = (id: string, filters: CustomerVisitsParams = {}) =>
  queryOptions({
    queryKey: [...customerKeys.detail(id), 'visits', filters] as const,
    queryFn: () => getCustomerVisits(id, filters),
    placeholderData: keepPreviousData
  });

export const customerRoutesOptions = (id: string) =>
  queryOptions({
    queryKey: [...customerKeys.detail(id), 'routes'] as const,
    queryFn: () => getCustomerRoutes(id)
  });

export const saleOptionsQueryOptions = () =>
  queryOptions({
    queryKey: customerKeys.saleOptions(),
    queryFn: getSaleOptions
  });

// Danh sách nhóm cam kết cho bộ lọc, tải một lần (API mặc định chỉ trả 20 nhóm)
export const committedGroupOptionsQueryOptions = () =>
  queryOptions({
    queryKey: customerKeys.committedGroupOptions(),
    queryFn: () => getCommittedRevenueGroups({ limit: 100, offset: 0 }),
    staleTime: 5 * 60 * 1000
  });

export const customersQueryOptions = (filters: CustomerFilterPrams) =>
  queryOptions({
    queryKey: customerKeys.list(filters),
    queryFn: () => getCustomers(filters),
    placeholderData: keepPreviousData
  });

export const customerByIdOptions = (id: string) =>
  queryOptions({
    queryKey: customerKeys.detail(id),
    queryFn: () => getCustomerById(id),
    retry: false
  });
