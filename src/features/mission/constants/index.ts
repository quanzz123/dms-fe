import {
  MISSION_STATUS,
  MISSION_TASK_STATUS,
  USER_ROLE,
  type MissionStatus,
  type MissionTaskStatus,
  type UserRole
} from '@/constants';

// Phạm vi giao nhiệm vụ.
// TODO: giá trị chuỗi là tạm đặt, đối chiếu với BE rồi sửa tại đây.
export const MISSION_ASSIGNEE_SCOPE = {
  USERS: 'users', // một hoặc nhiều nhân viên cụ thể
  ALL_SALE: 'all_sale', // toàn bộ nhân viên sale
  ALL_DRIVER: 'all_driver', // toàn bộ nhân viên giao hàng
  ALL: 'all' // toàn bộ nhân viên
} as const;
export type MissionAssigneeScope =
  (typeof MISSION_ASSIGNEE_SCOPE)[keyof typeof MISSION_ASSIGNEE_SCOPE];

export const MISSION_ASSIGNEE_SCOPE_LABEL: Record<MissionAssigneeScope, string> = {
  [MISSION_ASSIGNEE_SCOPE.USERS]: 'Nhân viên được chọn',
  [MISSION_ASSIGNEE_SCOPE.ALL_SALE]: 'Toàn bộ nhân viên sale',
  [MISSION_ASSIGNEE_SCOPE.ALL_DRIVER]: 'Toàn bộ nhân viên giao hàng',
  [MISSION_ASSIGNEE_SCOPE.ALL]: 'Toàn bộ nhân viên'
};

// Vai trò của người nhận nhiệm vụ (UserRole dùng chung, nhãn hiển thị riêng cho feature này)
export const MISSION_USER_ROLE_LABEL: Record<UserRole, string> = {
  [USER_ROLE.ADMIN]: 'Quản trị viên',
  [USER_ROLE.SALE]: 'NV kinh doanh',
  [USER_ROLE.DRIVER]: 'NV giao hàng'
};

// Loại nhiệm vụ.
// TODO: giá trị chuỗi là tạm đặt, đối chiếu với BE rồi sửa tại đây.
export const MISSION_TYPE = {
  DISPLAY: 'display',
  SURVEY: 'survey',
  RECALL: 'recall',
  OTHER: 'other'
} as const;
export type MissionType = (typeof MISSION_TYPE)[keyof typeof MISSION_TYPE];

export const MISSION_TYPE_LABEL: Record<MissionType, string> = {
  [MISSION_TYPE.DISPLAY]: 'Trưng bày',
  [MISSION_TYPE.SURVEY]: 'Khảo sát',
  [MISSION_TYPE.RECALL]: 'Thu hồi hàng',
  [MISSION_TYPE.OTHER]: 'Khác'
};

export const MISSION_STATUS_LABEL: Record<MissionStatus, string> = {
  [MISSION_STATUS.TODO]: 'Chưa làm',
  [MISSION_STATUS.OVERDUE]: 'Quá hạn',
  [MISSION_STATUS.DONE]: 'Hoàn thành',
  [MISSION_STATUS.FAILED]: 'Không hoàn thành',
  [MISSION_STATUS.CANCELLED]: 'Đã huỷ'
};

export const MISSION_TASK_STATUS_LABEL: Record<MissionTaskStatus, string> = {
  [MISSION_TASK_STATUS.COMPLETED]: 'Hoàn thành',
  [MISSION_TASK_STATUS.INCOMPLETE]: 'Chưa hoàn thành',
  [MISSION_TASK_STATUS.CANCELLED]: 'Đã huỷ'
};
