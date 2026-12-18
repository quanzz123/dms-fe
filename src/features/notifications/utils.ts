import { addDays, format, parseISO } from 'date-fns';
import { ROLE_LABEL, SYSTEM_TYPE_GROUPS, type SystemNotificationType } from './constants';

const TIME_ZONE = 'Asia/Ho_Chi_Minh';

// Ví dụ: 1,2 MB · 820 KB
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString('vi-VN')} KB`;
}

export function formatCount(value: number): string {
  return value.toLocaleString('vi-VN');
}

// Tỉ lệ 0..1 thành phần trăm làm tròn; null là "—"
export function formatRate(rate: number | null): string {
  return rate === null ? '—' : `${Math.round(rate * 100)}%`;
}

export function readRate(read: number, total: number | null): number | null {
  return total ? read / total : null;
}

export function roleLabel(role: string | null | undefined): string {
  return role ? (ROLE_LABEL[role] ?? role) : '—';
}

export function systemTypeGroup(type: SystemNotificationType) {
  return SYSTEM_TYPE_GROUPS.find((group) => group.types.includes(type));
}

// Ngày (YYYY-MM-DD) và giờ (HH:mm) theo giờ Việt Nam của một thời điểm, để đổ vào form
export function toVnDateTimeParts(value: string | Date): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return {
    date: `${part('year')}-${part('month')}-${part('day')}`,
    time: `${part('hour')}:${part('minute')}`
  };
}

// Ngày + giờ do admin chọn (giờ Việt Nam) thành ISO 8601 kèm múi giờ, như API yêu cầu
export function toVnIso(date: string, time: string): string {
  return `${date}T${time}:00+07:00`;
}

// Khoảng mặc định của nhật ký hệ thống: 30 ngày tính tới hôm nay (giờ Việt Nam)
export function defaultLogRange(days: number): { from: string; to: string } {
  const today = toVnDateTimeParts(new Date()).date;
  return { from: format(addDays(parseISO(today), -(days - 1)), 'yyyy-MM-dd'), to: today };
}
