import { z } from 'zod';
import { RETURN_KIND, RETURN_STATUS } from '@/constants';

// Search params của trang trả hàng/bảo hành; giá trị sai sẽ bị bỏ qua thay vì làm lỗi route
export const returnSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  perPage: z.number().int().min(1).max(100).catch(10),
  search: z.string().optional().catch(undefined),
  status: z.enum(RETURN_STATUS).optional().catch(undefined),
  type: z.enum(RETURN_KIND).optional().catch(undefined),
  senderUserId: z.number().optional().catch(undefined),
  // Khoảng ngày tạo (YYYY-MM-DD), map sang params from/to của API
  dateFrom: z.string().optional().catch(undefined),
  dateTo: z.string().optional().catch(undefined)
});

export type ReturnSearch = z.infer<typeof returnSearchSchema>;
