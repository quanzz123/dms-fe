import type { MissionStatus, MissionTaskStatus, UserRole } from '@/constants';

// Nhân viên liên quan đến nhiệm vụ: người nhận, người tạo, hoặc người có thể chọn làm người nhận
// (GET users/no-pagination, role lấy theo tham số `role` đã gọi)
export interface MissionUser {
  id: number;
  fullName: string;
  role: UserRole;
}

// Một dòng trong danh sách nhiệm vụ
export interface Mission {
  id: number;
  kind: string;
  title: string;
  dueAt: string | null;
  status: MissionTaskStatus;
  progress: { done: number; total: number };
  assignees: MissionUser[];
  assigneeCount: number | null;
  createdAt: string | null;
}

// Chi tiết nhiệm vụ (theo response BE)
export interface MissionDetail {
  id: number;
  kind: string;
  title: string;
  content: string;
  dueAt: string | null;
  status: MissionTaskStatus;
  progress: { done: number; total: number };
  assigneeCount: number | null;
  counts: Record<MissionStatus, number>;
  cancelledAt: string | null;
  createdBy: MissionUser;
  createdAt: string | null;
  canEdit: boolean;
  canCancel: boolean;
  assignments: MissionAssignment[];
}

export interface MissionFilters {
  limit?: number;
  offset?: number;
  search?: string;
  dueFrom?: string;
  dueTo?: string;
  assigneeUserId?: number;
  assigneeRole?: UserRole; // sale hoặc driver
  status?: MissionTaskStatus[];
}

export interface MissionListResponse {
  items: Mission[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

// Ảnh đính kèm kết quả / giải trình (theo response BE)
export interface MissionAssignmentPhoto {
  mediaId: number;
  url: string;
}

// Kết quả người nhận ghi lại
export interface MissionAssignmentResult {
  completedAt: string | null;
  note: string | null;
  photos: MissionAssignmentPhoto[];
}

// Giải trình của người nhận (khi không hoàn thành / quá hạn)
export interface MissionAssignmentExplanation {
  explainedAt: string | null;
  reasonCode: string | null;
  reasonName: string | null;
  content: string | null;
  photos: MissionAssignmentPhoto[];
}

// Một dòng của danh sách "theo từng người": một việc của một người trong một nhiệm vụ (theo response BE)
export interface MissionAssignment {
  id: number;
  taskId: number;
  title: string;
  dueAt: string | null;
  status: MissionStatus;
  assignee: MissionUser;
  completedAt: string | null;
  explainedAt: string | null;
  createdAt: string | null;
  result: MissionAssignmentResult | null;
  explanation: MissionAssignmentExplanation | null;
}

export interface MissionAssignmentFilters {
  limit?: number;
  offset?: number;
  search?: string;
  dueFrom?: string;
  dueTo?: string;
  assigneeUserId?: number;
  assigneeRole?: UserRole; // sale hoặc driver
  status?: MissionStatus[];
}

export interface MissionAssignmentListResponse {
  items: MissionAssignment[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

// Body sửa nhiệm vụ (PUT admin/tasks/:id): người nhận chỉ gửi phần thay đổi
export interface UpdateMissionPayload {
  title: string;
  content: string;
  // ISO 8601 kèm múi giờ, ví dụ 2026-11-20T17:00:00+07:00
  dueAt: string;
  addUserIds: number[];
  removeUserIds: number[];
}

// Body tạo nhiệm vụ (POST admin/tasks)
export interface CreateMissionPayload {
  title: string;
  content: string;
  // ISO 8601 kèm múi giờ, ví dụ 2026-11-20T17:00:00+07:00
  dueAt: string;
  assigneeUserIds: number[];
}

// Một nhiệm vụ trong body tạo hàng loạt (POST admin/tasks/bulk): mỗi dòng một người nhận
export interface CreateMissionBulkItem {
  title: string;
  content: string;
  // ISO 8601 kèm múi giờ, ví dụ 2026-11-20T17:00:00+07:00
  dueAt: string;
  assigneeUserId: number;
}

export interface CreateMissionsBulkPayload {
  items: CreateMissionBulkItem[];
}

export interface CreateMissionsBulkResponse {
  items: MissionDetail[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}
