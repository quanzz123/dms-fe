import { apiClient } from '@/lib/api-client';
import type {
  ChangeEmployeePasswordPayload,
  IssuePasswordResponse,
  PosSyncStatus,
  PosSyncSummary
} from './types';

// đặt lại mk dung chung cho cả 2 role
export async function changeEmployeePassword(
  id: string,
  data: ChangeEmployeePasswordPayload
): Promise<void> {
  await apiClient<unknown>({ method: 'PUT', url: `/users/${id}/password`, data });
}

// Cấp mật khẩu tạm ngẫu nhiên, dùng chung cho cả 2 role
export async function issueEmployeePassword(id: string): Promise<IssuePasswordResponse> {
  return apiClient<IssuePasswordResponse>({ method: 'POST', url: `/users/${id}/issue-password` });
}

// Kích hoạt/khoá tài khoản dùng chung cho cả 2 role; mỗi role tự invalidate query của mình
export async function activateEmployee(id: string): Promise<void> {
  await apiClient<unknown>({ method: 'PUT', url: `/users/${id}/activate` });
}

export async function deactivateEmployee(id: string): Promise<void> {
  await apiClient<unknown>({ method: 'PUT', url: `/users/${id}/deactivate` });
}

// Cấu hình đồng bộ POS và kết quả các lần chạy gần nhất
export async function getPosSyncStatus(): Promise<PosSyncStatus> {
  return apiClient<PosSyncStatus>({ method: 'GET', url: '/pos/sync/status' });
}

// Kéo toàn bộ nhân viên từ POS về ngay
export async function syncPosUsers(): Promise<PosSyncSummary> {
  return apiClient<PosSyncSummary>({ method: 'POST', url: '/pos/sync/users' });
}
