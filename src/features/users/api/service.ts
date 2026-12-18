import { apiClient } from '@/lib/api-client';
import type { CurrentUser } from './types';

export async function getCurrentUser(): Promise<CurrentUser> {
  return apiClient<CurrentUser>({
    method: 'GET',
    url: '/users/me'
  });
}
