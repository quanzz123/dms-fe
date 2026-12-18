import { apiClient, setAuthTokens } from '@/lib/api-client';
import type {
  Account,
  AccountFilters,
  AccountsResponse,
  ChangeAccountPasswordPayload,
  ChangeMyPasswordPayload,
  ChangeMyPasswordResponse,
  CreateAccountPayload,
  UpdateAccountPayload
} from './types';

export function getAccounts(filters: AccountFilters): Promise<AccountsResponse> {
  return apiClient<AccountsResponse>({
    method: 'GET',
    url: '/admin/accounts',
    params: filters,
    paramsSerializer: { indexes: null }
  });
}

export function getAccount(id: number): Promise<Account> {
  return apiClient<Account>({ method: 'GET', url: `/admin/accounts/${id}` });
}

export function updateAccount(id: number, data: UpdateAccountPayload): Promise<Account> {
  return apiClient<Account>({ method: 'PUT', url: `/admin/accounts/${id}`, data });
}

export function createAccount(data: CreateAccountPayload): Promise<Account> {
  return apiClient<Account>({ method: 'POST', url: '/admin/accounts', data });
}

export async function deleteAccount(id: number): Promise<void> {
  await apiClient<unknown>({ method: 'DELETE', url: `/admin/accounts/${id}` });
}

export async function activateAccount(id: number): Promise<void> {
  await apiClient<unknown>({ method: 'PUT', url: `/admin/accounts/${id}/activate` });
}

export async function deactivateAccount(id: number): Promise<void> {
  await apiClient<unknown>({ method: 'PUT', url: `/admin/accounts/${id}/deactivate` });
}

export async function changeAccountPassword(
  id: number,
  data: ChangeAccountPasswordPayload
): Promise<void> {
  await apiClient<unknown>({ method: 'PUT', url: `/admin/accounts/${id}/password`, data });
}

export async function changeMyPassword(data: ChangeMyPasswordPayload): Promise<void> {
  const response = await apiClient<ChangeMyPasswordResponse>({
    method: 'POST',
    url: '/auth/change-password',
    data
  });

  // Thay token mới để vẫn giữ đăng nhập sau khi đổi mật khẩu
  setAuthTokens({ accessToken: response.accessToken });
}
