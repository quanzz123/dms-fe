import { z } from 'zod';
import { DELIVERY_STATUS } from '@/constants';
import { FILTERABLE_POS_ORDER_STATUS } from '../constants';

// Lọc nhiều giá trị: lưu trên URL và gửi API dạng chuỗi cách nhau dấu phẩy ("a,b"); bỏ giá trị không hợp lệ
const statusListSchema = (allowed: readonly string[]) =>
  z
    .string()
    .transform((value) => {
      const list = value.split(',').filter((item) => allowed.includes(item));
      return list.length ? list.join(',') : undefined;
    })
    .optional()
    .catch(undefined);

export const parseStatusList = (value?: string) => (value ? value.split(',') : []);
export const joinStatusList = (list: string[]) => (list.length ? list.join(',') : undefined);

export const deliverySearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  perPage: z.number().int().min(1).max(100).catch(10),
  search: z.string().optional().catch(undefined),
  status: statusListSchema(Object.values(DELIVERY_STATUS)),
  orderStatus: statusListSchema(Object.values(FILTERABLE_POS_ORDER_STATUS)),
  // Nhiều id tài xế cách nhau dấu phẩy ("3,5,8"), tối đa 50; bỏ giá trị không phải số
  employeeId: z
    .string()
    .transform((value) => {
      const list = value.split(',').filter((item) => /^\d+$/.test(item)).slice(0, 50);
      return list.length ? list.join(',') : undefined;
    })
    .optional()
    .catch(undefined),
  dateFrom: z.string().optional().catch(undefined),
  dateTo: z.string().optional().catch(undefined),
  area: z.array(z.string()).optional().catch(undefined),
  // Id (posInvoiceId) dòng mở sẵn chi tiết khi đi từ trang khác sang
  expanded: z.coerce.number().int().optional().catch(undefined)
});

export type DeliverySearch = z.infer<typeof deliverySearchSchema>;

// Các bộ lọc hiển thị trên toolbar (lấy từ search params trên URL)
export type DeliveryToolbarFilters = Pick<
  DeliverySearch,
  'search' | 'status' | 'orderStatus' | 'employeeId' | 'dateFrom' | 'dateTo' | 'area'
>;
