import { apiClient } from '@/lib/api-client';
import type {
  CommittedRevenueGroupsParams,
  CommittedRevenueGroupsResponse,
  CustomerDetail,
  CustomerFilterPrams,
  CustomerLocationHistoryParams,
  CustomerLocationHistoryResponse,
  CustomerNote,
  CustomerNotesParams,
  CustomerNotesResponse,
  CustomerOverdueInvoicesParams,
  CustomerOverdueInvoicesResponse,
  CustomersResponse,
  CustomerRoutesResponse,
  CustomerVisitsParams,
  CustomerVisitsResponse,
  SaleOption
} from './types';

export async function getCustomers(filters: CustomerFilterPrams): Promise<CustomersResponse> {
  const { page = 1, pageSize = 20, ...rest } = filters;
  return apiClient<CustomersResponse>({
    method: 'GET',
    url: 'admin/customers',
    params: { ...rest, limit: pageSize, offset: (page - 1) * pageSize },
    paramsSerializer: { indexes: null }
  });
}

export async function getCommittedRevenueGroups(
  filters: CommittedRevenueGroupsParams = {}
): Promise<CommittedRevenueGroupsResponse> {
  return apiClient<CommittedRevenueGroupsResponse>({
    method: 'GET',
    url: 'admin/committed-revenue-groups',
    params: filters
  });
}

export async function getCustomerById(id: string | number): Promise<CustomerDetail> {
  return apiClient<CustomerDetail>({
    method: 'GET',
    url: `admin/customers/${id}`
  });
}

export async function getCustomerOverdueInvoices(
  id: string | number,
  filters: CustomerOverdueInvoicesParams = {}
): Promise<CustomerOverdueInvoicesResponse> {
  return apiClient<CustomerOverdueInvoicesResponse>({
    method: 'GET',
    url: `admin/customers/${id}/overdue-invoices`,
    params: filters,
    paramsSerializer: { indexes: null }
  });
}

export async function getCustomerLocationHistory(
  id: string | number,
  filters: CustomerLocationHistoryParams = {}
): Promise<CustomerLocationHistoryResponse> {
  return apiClient<CustomerLocationHistoryResponse>({
    method: 'GET',
    url: `admin/customers/${id}/location-history`,
    params: filters,
    paramsSerializer: { indexes: null }
  });
}

export async function getCustomerRoutes(id: string | number): Promise<CustomerRoutesResponse> {
  return apiClient<CustomerRoutesResponse>({
    method: 'GET',
    url: `admin/customers/${id}/routes`
  });
}

export async function getCustomerVisits(
  id: string | number,
  filters: CustomerVisitsParams = {}
): Promise<CustomerVisitsResponse> {
  return apiClient<CustomerVisitsResponse>({
    method: 'GET',
    url: `admin/customers/${id}/visits`,
    params: filters,
    paramsSerializer: { indexes: null }
  });
}

export async function getCustomerNotes(
  id: string | number,
  filters: CustomerNotesParams = {}
): Promise<CustomerNotesResponse> {
  return apiClient<CustomerNotesResponse>({
    method: 'GET',
    url: `admin/customers/${id}/notes`,
    params: filters,
    paramsSerializer: { indexes: null }
  });
}

export async function pinCustomerNote(noteId: number): Promise<CustomerNote> {
  return apiClient<CustomerNote>({
    method: 'PUT',
    url: `admin/customer-notes/${noteId}/pin`
  });
}

export async function unpinCustomerNote(noteId: number): Promise<CustomerNote> {
  return apiClient<CustomerNote>({
    method: 'PUT',
    url: `admin/customer-notes/${noteId}/unpin`
  });
}

export async function hideCustomerNote(noteId: number): Promise<CustomerNote> {
  return apiClient<CustomerNote>({
    method: 'PUT',
    url: `admin/customer-notes/${noteId}/hide`
  });
}

export async function showCustomerNote(noteId: number): Promise<CustomerNote> {
  return apiClient<CustomerNote>({
    method: 'PUT',
    url: `admin/customer-notes/${noteId}/show`
  });
}

export async function getSaleOptions(): Promise<SaleOption[]> {
  const response = await apiClient<SaleOption[] | { items: SaleOption[] }>({
    method: 'GET',
    url: '/users/no-pagination',
    params: { role: 'sale' }
  });
  return Array.isArray(response) ? response : (response?.items ?? []);
}
