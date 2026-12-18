import { z } from 'zod';
import { MISSION_STATUS, MISSION_TASK_STATUS, USER_ROLE } from '@/constants';
import { MISSION_TYPE } from '../constants';

const STATUS_VALUES = [
  ...new Set([...Object.values(MISSION_STATUS), ...Object.values(MISSION_TASK_STATUS)])
] as [string, ...string[]];

// Search params dùng chung của hai trang nhiệm vụ (/mission/by-person, /mission/by-mission); giá trị sai sẽ bị bỏ qua thay vì làm lỗi route
export const missionSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  perPage: z.number().int().min(1).max(100).catch(10),
  search: z.string().optional().catch(undefined),
  type: z.enum(MISSION_TYPE).optional().catch(undefined),
  // Mỗi trang dùng một bộ trạng thái riêng: Từng việc (MISSION_TASK_STATUS), Theo nhiệm vụ (MISSION_STATUS)
  status: z.array(z.enum(STATUS_VALUES)).optional().catch(undefined),
  assignee: z.number().optional().catch(undefined),
  // Vai trò người nhận: nhân viên kinh doanh hoặc giao hàng
  assigneeRole: z.enum([USER_ROLE.SALE, USER_ROLE.DRIVER]).optional().catch(undefined),
  dateFrom: z.string().optional().catch(undefined),
  dateTo: z.string().optional().catch(undefined)
});

export type MissionSearch = z.infer<typeof missionSearchSchema>;

// Các bộ lọc hiển thị trên toolbar (lấy từ search params trên URL)
export type MissionToolbarFilters = Pick<
  MissionSearch,
  'search' | 'type' | 'status' | 'assignee' | 'assigneeRole' | 'dateFrom' | 'dateTo'
>;
