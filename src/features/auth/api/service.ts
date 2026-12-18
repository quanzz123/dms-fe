import { apiClient, clearAuthTokens, setAuthTokens } from '@/lib/api-client';
import type { LoginPayload, LoginResponse } from './types';

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await apiClient<LoginResponse>({
    method: 'POST',
    url: '/auth/cms/login',
    data: payload
  });

  setAuthTokens({ accessToken: response.accessToken });

  return response;
}

export async function logout() {
  try {
    await apiClient<{ message: string }>({
      method: 'POST',
      url: '/auth/logout'
    });
  } finally {
    clearAuthTokens();
  }
}
