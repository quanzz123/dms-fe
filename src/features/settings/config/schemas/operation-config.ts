import { z } from 'zod';

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Giờ không hợp lệ (HH:mm)');

const CLOSE_TIME_MIN = '17:00';
const CLOSE_TIME_MAX = '23:59';
const RADIUS_MIN = 50;
const RADIUS_MAX = 500;
const ACCURACY_MIN = 10;
const ACCURACY_MAX = 100;
const CHECKOUT_MINUTES_MIN = 30;
const CHECKOUT_MINUTES_MAX = 240;

export const operationConfigSchema = z
  .object({
    radiusM: z
      .number('Vui lòng nhập bán kính')
      .int('Bán kính phải là số nguyên')
      .min(RADIUS_MIN, `Bán kính tối thiểu ${RADIUS_MIN} m`)
      .max(RADIUS_MAX, `Bán kính tối đa ${RADIUS_MAX} m`),
    maxAccuracyM: z
      .number('Vui lòng nhập sai số GPS')
      .int('Sai số GPS phải là số nguyên')
      .min(ACCURACY_MIN, `Sai số GPS tối thiểu ${ACCURACY_MIN} m`)
      .max(ACCURACY_MAX, `Sai số GPS tối đa ${ACCURACY_MAX} m`),
    routeDayCloseTime: timeSchema.refine(
      (value) => value >= CLOSE_TIME_MIN && value <= CLOSE_TIME_MAX,
      `Mốc tự kết thúc phải từ ${CLOSE_TIME_MIN} đến ${CLOSE_TIME_MAX}`
    ),
    autoCheckoutMinutes: z
      .number('Vui lòng nhập số phút')
      .int('Số phút phải là số nguyên')
      .min(CHECKOUT_MINUTES_MIN, `Thời gian tự checkout tối thiểu ${CHECKOUT_MINUTES_MIN} phút`)
      .max(CHECKOUT_MINUTES_MAX, `Thời gian tự checkout tối đa ${CHECKOUT_MINUTES_MAX} phút`)
  })
  .refine((data) => data.maxAccuracyM <= data.radiusM, {
    error: 'Sai số GPS không được lớn hơn bán kính',
    path: ['maxAccuracyM']
  });

export type OperationConfigFormValues = z.infer<typeof operationConfigSchema>;
