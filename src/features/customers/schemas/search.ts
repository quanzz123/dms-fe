import { z } from 'zod';

export const customersSearchSchema = z.object({
  search: z.string().optional(),
  saleUserId: z.coerce.number().int().optional(),
  area: z.array(z.string()).optional(),
  committedGroupId: z.array(z.coerce.number().int()).optional(),
  // Trạng thái sort của bảng (JSON, cùng định dạng với useDataTable)
  sort: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).optional().default(10),
  // Khách hàng mở sẵn chi tiết (posCustomerId), dùng khi đi từ trang khác sang
  expanded: z.coerce.number().int().optional()
});

export type CustomersSearch = z.infer<typeof customersSearchSchema>;
