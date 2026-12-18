import { format, startOfMonth } from 'date-fns';
import * as z from 'zod';

// Ngày đầu tháng hiện tại (yyyy-MM-dd): tháng sớm nhất được đặt mục tiêu
export const getCurrentMonthStart = () => format(startOfMonth(new Date()), 'yyyy-MM-dd');

export const kpiFormSchema = z.object({
  targetKpi: z
    .string()
    .refine((value) => Number(value) > 0, 'Vui lòng nhập mục tiêu tháng lớn hơn 0'),
  // Lượt ghé và khách mới không bắt buộc: để trống thì gửi null
  targetStop: z
    .string()
    .refine((value) => value === '' || Number(value) > 0, 'Số lượt ghé phải lớn hơn 0'),
  targetNewCustomer: z
    .string()
    .refine((value) => value === '' || Number(value) > 0, 'Số khách mới phải lớn hơn 0'),
  // So chuỗi yyyy-MM-dd; tính mốc lúc validate để dialog mở qua tháng mới vẫn chặn đúng
  effectiveDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày áp dụng')
    .refine((value) => value >= getCurrentMonthStart(), 'Không thể đặt mục tiêu cho tháng đã qua')
});

export type KpiFormValues = z.infer<typeof kpiFormSchema>;
