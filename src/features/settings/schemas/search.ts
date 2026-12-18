import { z } from 'zod';

// Bộ lọc + phân trang của trang Tài khoản (/settings/accounts)
export const cmsAccountsSearchSchema = z.object({
  keyword: z.string().optional(),
  status: z.enum(['active', 'inactive']).optional(),
  page: z.number().optional().default(1),
  perPage: z.number().optional().default(10)
});

export type CmsAccountsSearch = z.infer<typeof cmsAccountsSearchSchema>;
