import { endOfDay, formatISO, parseISO, setHours, setMinutes, startOfDay } from 'date-fns';
import type { MissionAssignment, MissionAssignmentPhoto } from './api/types';

// Toolbar lưu ngày dạng YYYY-MM-DD (giờ local); đổi sang đầu/cuối ngày ISO 8601 kèm múi giờ
export function toDueRange(dateFrom?: string, dateTo?: string) {
  return {
    dueFrom: dateFrom ? formatISO(startOfDay(parseISO(dateFrom))) : undefined,
    dueTo: dateTo ? formatISO(endOfDay(parseISO(dateTo))) : undefined
  };
}

// Ngày + giờ HH:mm (giờ local) thành ISO 8601 kèm múi giờ; chưa nhập giờ thì lấy 00:00
export function toDueAt(date: Date | undefined, time: string) {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return formatISO(setMinutes(setHours(startOfDay(date ?? new Date()), hours), minutes));
}

// Giữ lại các giá trị trạng thái thuộc tập cho trước (URL dùng chung cho cả hai tab)
export function pickStatuses<T extends string>(
  values: readonly string[] | undefined,
  allowed: Record<string, T>
): T[] | undefined {
  const allowedValues: string[] = Object.values(allowed);
  const picked = (values ?? []).filter((value): value is T => allowedValues.includes(value));
  return picked.length > 0 ? picked : undefined;
}

// Ảnh của một việc: ưu tiên ảnh kết quả, không có thì lấy ảnh giải trình
export function getAssignmentPhotos(item: MissionAssignment): MissionAssignmentPhoto[] {
  const resultPhotos = item.result?.photos ?? [];
  return resultPhotos.length > 0 ? resultPhotos : (item.explanation?.photos ?? []);
}
