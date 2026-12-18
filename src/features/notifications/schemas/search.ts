import { z } from 'zod';
import {
  ANNOUNCEMENT_AUDIENCE,
  ANNOUNCEMENT_STATUS,
  PUSH_STATUS,
  SYSTEM_NOTIFICATION_TYPE
} from '../constants';

const dateParam = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .catch(undefined);

// Search params dùng chung của hai trang thông báo (/notifications/announcements, /notifications/system);
// giá trị sai bị bỏ qua thay vì làm lỗi route.
export const notificationsSearchSchema = z.object({
  page: z.number().int().min(1).optional().catch(undefined),
  perPage: z.number().int().min(1).max(100).optional().catch(undefined),
  search: z.string().optional().catch(undefined),
  from: dateParam,
  to: dateParam,
  // Tab Thông báo nội bộ
  status: z.enum(ANNOUNCEMENT_STATUS).optional().catch(undefined),
  audience: z.enum(ANNOUNCEMENT_AUDIENCE).optional().catch(undefined),
  // Tab Nhật ký hệ thống
  type: z.enum(SYSTEM_NOTIFICATION_TYPE).optional().catch(undefined),
  pushStatus: z.enum(PUSH_STATUS).optional().catch(undefined),
  userId: z.number().int().min(1).optional().catch(undefined),
  read: z.boolean().optional().catch(undefined)
});

export type NotificationsSearch = z.infer<typeof notificationsSearchSchema>;
