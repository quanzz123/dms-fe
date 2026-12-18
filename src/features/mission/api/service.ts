import { USER_ROLE, type UserRole } from '@/constants';
import { apiClient } from '@/lib/api-client';
import type {
  CreateMissionPayload,
  CreateMissionsBulkPayload,
  CreateMissionsBulkResponse,
  MissionAssignmentFilters,
  MissionAssignmentListResponse,
  MissionDetail,
  MissionFilters,
  MissionListResponse,
  MissionUser,
  UpdateMissionPayload
} from './types';

export async function getMissions(filters: MissionFilters = {}): Promise<MissionListResponse> {
  const { status, ...rest } = filters;
  return apiClient<MissionListResponse>({
    method: 'GET',
    url: 'admin/tasks',
    params: { ...rest, status: status?.length ? status.join(',') : undefined }
  });
}

export async function getMissionAssignments(
  filters: MissionAssignmentFilters = {}
): Promise<MissionAssignmentListResponse> {
  const { status, ...rest } = filters;
  return apiClient<MissionAssignmentListResponse>({
    method: 'GET',
    url: 'admin/tasks/assignments',
    params: { ...rest, status: status?.length ? status.join(',') : undefined }
  });
}

export async function getMission(id: number): Promise<MissionDetail> {
  return apiClient<MissionDetail>({ method: 'GET', url: `admin/tasks/${id}` });
}

export async function createMission(data: CreateMissionPayload): Promise<MissionDetail> {
  return apiClient<MissionDetail>({ method: 'POST', url: 'admin/tasks', data });
}

export async function createMissionsBulk(
  data: CreateMissionsBulkPayload
): Promise<CreateMissionsBulkResponse> {
  return apiClient<CreateMissionsBulkResponse>({ method: 'POST', url: 'admin/tasks/bulk', data });
}

export async function cancelMission(id: number): Promise<MissionDetail> {
  return apiClient<MissionDetail>({ method: 'POST', url: `admin/tasks/${id}/cancel` });
}

export async function updateMission(
  id: number,
  data: UpdateMissionPayload
): Promise<MissionDetail> {
  return apiClient<MissionDetail>({ method: 'PUT', url: `admin/tasks/${id}`, data });
}

// Nhân viên sale và giao hàng. Endpoint lọc theo `role` nên gọi riêng từng vai trò để biết vai trò của mỗi người.
export async function getMissionUserOptions(): Promise<MissionUser[]> {
  const roles: UserRole[] = [USER_ROLE.SALE, USER_ROLE.DRIVER];
  const lists = await Promise.all(
    roles.map(async (role) => {
      const response = await apiClient<
        { id: number; fullName: string }[] | { items: { id: number; fullName: string }[] }
      >({ method: 'GET', url: '/users/no-pagination', params: { role } });
      const items = Array.isArray(response) ? response : (response?.items ?? []);
      return items.map((user) => ({ id: user.id, fullName: user.fullName, role }));
    })
  );
  return lists.flat();
}
