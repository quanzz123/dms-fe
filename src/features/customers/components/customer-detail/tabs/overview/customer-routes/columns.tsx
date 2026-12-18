import type { ColumnDef } from '@tanstack/react-table';
import { createColumn } from '@/components/ui/table/column-helpers';
import { ROUTE_RECURRENCE, ROUTE_SCHEDULE_TYPE } from '@/constants';
import type { CustomerRoute } from '../../../../../api/types';

// weekdays: 1 = Thứ 2 ... 7 = Chủ nhật
const WEEKDAY_LABEL = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'Chủ nhật'];

function formatSchedule(route: CustomerRoute): string {
  if (route.scheduleType === ROUTE_SCHEDULE_TYPE.CUSTOM) return 'Tuỳ chọn';
  if (route.recurrence === ROUTE_RECURRENCE.WEEKLY && route.weekdays?.length) {
    return `Định kỳ · ${route.weekdays.map((day) => WEEKDAY_LABEL[day - 1] ?? day).join(', ')}`;
  }
  if (route.recurrence === ROUTE_RECURRENCE.BIWEEKLY && route.weekdays?.length) {
    return `2 tuần/lần · ${route.weekdays.map((day) => WEEKDAY_LABEL[day - 1] ?? day).join(', ')}`;
  }
  if (route.recurrence === ROUTE_RECURRENCE.MONTHLY && route.monthDays?.length) {
    return `Ngày ${route.monthDays.join(', ')} hàng tháng`;
  }
  return '—';
}

export const customerRouteColumns: ColumnDef<CustomerRoute>[] = [
  createColumn<CustomerRoute>('name', 'Tuyến mẫu', (route) => route.name),
  createColumn<CustomerRoute>('sale', 'Sale', (route) => route.sale.fullName),
  createColumn<CustomerRoute>('schedule', 'Lịch', formatSchedule),
  createColumn<CustomerRoute>(
    'position',
    'Thứ tự',
    (route) => `${route.position}/${route.customerCount}`
  )
];
