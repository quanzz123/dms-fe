import { z } from 'zod';
import { DELEGATION_STATUS } from '@/constants';
import { EMPLOYEE_STATUS, KPI_ACHIEVEMENT, PERIOD_TYPE } from '../shared/constants';

export const employeesSearchSchema = z.object({
  delegationStatus: z.enum(DELEGATION_STATUS).optional().catch(undefined),
  // Bộ lọc tab Giao thay: từ khóa và khoảng ngày (YYYY-MM-DD)
  search: z.string().optional().catch(undefined),
  fromDate: z.string().optional().catch(undefined),
  toDate: z.string().optional().catch(undefined),
  // Chỉ xem giao thay của một nhân viên vắng mặt (id), dùng khi đi từ trang khác sang
  absentUserId: z.coerce.number().int().optional().catch(undefined),
  // Bộ lọc tab NV kinh doanh; giá trị mặc định không ghi lên URL
  keyword: z.string().optional(),
  // Mặc định (không có trên URL) là active; 'all' là bỏ lọc trạng thái
  status: z.union([z.enum(EMPLOYEE_STATUS), z.literal('all')]).optional(),
  // Trạng thái KPI (chỉ tab NV kinh doanh); không có là tất cả
  achievement: z.enum(KPI_ACHIEVEMENT).optional().catch(undefined),
  // Đã cấp mật khẩu (true) hoặc chưa cấp (false) (chỉ tab NV kinh doanh); không có là tất cả
  hasPassword: z.boolean().optional().catch(undefined),
  periodType: z.enum(PERIOD_TYPE).optional(),
  period: z.string().optional(),
  // Khoảng ngày YYYY-MM-DD (tab NV giao hàng); không dùng chung với kỳ ở trên
  from: z.string().optional().catch(undefined),
  to: z.string().optional().catch(undefined),
  page: z.number().optional().default(1),
  perPage: z.number().optional().default(10),
  // Nhân viên mở sẵn chi tiết (id), dùng khi đi từ trang khác sang
  expanded: z.coerce.number().int().optional()
});

export type EmployeesSearch = z.infer<typeof employeesSearchSchema>;
