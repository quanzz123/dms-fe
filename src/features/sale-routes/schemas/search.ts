import { z } from 'zod';
import { ROUTE_STATUS } from '@/constants';
import { toDateParam } from '@/shared/utils';

export const saleRoutesSearchSchema = z.object({
  page: z.number().optional().default(1),
  perPage: z.number().optional().default(10),
  search: z.string().optional(),
  status: z.enum(ROUTE_STATUS).optional(),
  saleUserId: z.string().optional(),
  // Sắp xếp do useDataTable ghi (JSON); phải khai báo để route không bỏ param này
  sort: z.string().optional(),
  // Khoảng ngày YYYY-MM-DD (tối đa 31 ngày), mặc định là hôm nay
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .default(() => toDateParam(new Date())),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .default(() => toDateParam(new Date()))
});

export type SaleRoutesSearch = z.infer<typeof saleRoutesSearchSchema>;
