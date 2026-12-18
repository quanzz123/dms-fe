import { ROUTE_RECURRENCE, ROUTE_SCHEDULE_TYPE } from '@/constants';
import type { RouteRecurrence, RouteScheduleType } from '@/constants';

// weekdays: 1 = Thứ 2 ... 7 = Chủ nhật
const WEEKDAY_LABEL = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'Chủ nhật'];

interface RouteScheduleInput {
  scheduleType: RouteScheduleType;
  recurrence: RouteRecurrence | null;
  weekdays: number[] | null;
  monthDays: number[] | null;
}

// Mô tả lịch của tuyến: "Định kỳ · T2, T5", "Ngày 5, 20 hàng tháng"...; không xác định thì trả về "—"
export function formatRouteSchedule(route: RouteScheduleInput): string {
  const weekdays = route.weekdays?.map((day) => WEEKDAY_LABEL[day - 1] ?? day).join(', ');
  if (route.scheduleType === ROUTE_SCHEDULE_TYPE.CUSTOM) return 'Tuỳ chọn';
  if (route.recurrence === ROUTE_RECURRENCE.WEEKLY && weekdays) return `Định kỳ · ${weekdays}`;
  if (route.recurrence === ROUTE_RECURRENCE.BIWEEKLY && weekdays) return `2 tuần/lần · ${weekdays}`;
  if (route.recurrence === ROUTE_RECURRENCE.MONTHLY && route.monthDays?.length) {
    return `Ngày ${route.monthDays.join(', ')} hàng tháng`;
  }
  return '—';
}
