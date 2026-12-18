import { z } from 'zod';
import { DASHBOARD_PERIOD } from '../constants';

// Search params của trang Tổng quan; giá trị sai trên URL bị bỏ qua thay vì làm lỗi route.
// Không có `date` là hôm nay.
export const overviewSearchSchema = z.object({
  period: z.enum(DASHBOARD_PERIOD).default(DASHBOARD_PERIOD.DAY).catch(DASHBOARD_PERIOD.DAY),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined),
  // Ngày so sánh, chỉ dùng ở màn Ngày; không có là ngày liền trước
  compareDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined)
});

export type OverviewSearch = z.infer<typeof overviewSearchSchema>;
