import { formatCompactAmount, formatVnd, toDateParam } from '@/shared/utils';
import { DASHBOARD_PERIOD, type DashboardPeriod } from './constants';

// Ngày `YYYY-MM-DD` dịch đi `days` ngày (âm là lùi), tính theo lịch, không theo múi giờ
function addDays(date: string, days: number): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

// Quý (1–4) chứa ngày `YYYY-MM-DD`
export function quarterOf(date: string): number {
  return Math.ceil(Number(date.slice(5, 7)) / 3);
}

export function todayParam(): string {
  return toDateParam(new Date());
}

// Ngày đại diện của kỳ liền trước / liền sau; kỳ đang chạy thì không vượt quá hôm nay
export function shiftPeriod(
  period: DashboardPeriod,
  date: string,
  step: -1 | 1,
  today: string
): string {
  let next: string;
  if (period === DASHBOARD_PERIOD.DAY) {
    next = addDays(date, step);
  } else if (period === DASHBOARD_PERIOD.MONTH) {
    const year = Number(date.slice(0, 4));
    const month = Number(date.slice(5, 7)) - 1 + step;
    const target = new Date(Date.UTC(year, month, 1));
    next = target.toISOString().slice(0, 10);
  } else if (period === DASHBOARD_PERIOD.QUARTER) {
    const year = Number(date.slice(0, 4));
    const quarterStartMonth = quarterOf(date) * 3 - 3 + step * 3;
    next = new Date(Date.UTC(year, quarterStartMonth, 1)).toISOString().slice(0, 10);
  } else {
    next = `${Number(date.slice(0, 4)) + step}-01-01`;
  }
  return next > today ? today : next;
}

// Kỳ chứa `date` đã chạm tới kỳ của hôm nay chưa (để khoá nút "kỳ sau")
export function isCurrentPeriod(period: DashboardPeriod, date: string, today: string): boolean {
  if (period === DASHBOARD_PERIOD.DAY) return date >= today;
  if (period === DASHBOARD_PERIOD.MONTH) return date.slice(0, 7) >= today.slice(0, 7);
  if (period === DASHBOARD_PERIOD.QUARTER) {
    return (
      date.slice(0, 4) > today.slice(0, 4) ||
      (date.slice(0, 4) === today.slice(0, 4) && quarterOf(date) >= quarterOf(today))
    );
  }
  return date.slice(0, 4) >= today.slice(0, 4);
}

const dayMonthYear = (date: string) =>
  `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
const dayMonth = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

// Tên kỳ trên bộ chọn: "19/11/2026", "Tháng 11/2026", "Năm 2026"
export function periodLabel(period: DashboardPeriod, date: string): string {
  if (period === DASHBOARD_PERIOD.DAY) return dayMonthYear(date);
  if (period === DASHBOARD_PERIOD.MONTH) return `Tháng ${date.slice(5, 7)}/${date.slice(0, 4)}`;
  if (period === DASHBOARD_PERIOD.QUARTER) return `Quý ${quarterOf(date)}/${date.slice(0, 4)}`;
  return `Năm ${date.slice(0, 4)}`;
}

// Khoảng ngày: "19/11/2026" hoặc "01/11 – 19/11/2026"
export function rangeLabel(from: string, to: string): string {
  if (from === to) return dayMonthYear(from);
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${sameYear ? dayMonth(from) : dayMonthYear(from)} – ${dayMonthYear(to)}`;
}

// Nhãn trục X của biểu đồ: giờ "8h", ngày "19", tháng "T11"
export function bucketLabel(period: DashboardPeriod, bucket: string): string {
  if (period === DASHBOARD_PERIOD.DAY) return `${Number(bucket)}h`;
  if (period === DASHBOARD_PERIOD.MONTH) return String(Number(bucket.slice(8, 10)));
  return `T${Number(bucket.slice(5, 7))}`;
}

// Nhãn đầy đủ trong tooltip: "08:00", "19/11/2026", "Tháng 11/2026"
export function bucketTooltipLabel(period: DashboardPeriod, bucket: string): string {
  if (period === DASHBOARD_PERIOD.DAY) return `${bucket}:00 – ${bucket}:59`;
  if (period === DASHBOARD_PERIOD.MONTH) return dayMonthYear(bucket);
  return `Tháng ${bucket.slice(5, 7)}/${bucket.slice(0, 4)}`;
}

// (này − trước) / trước, %; null khi kỳ trước bằng 0 (không so được)
export function changePercent(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
}

const percentFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 1
});

// 63,3%; null là "—"
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return `${percentFormatter.format(value)}%`;
}

export function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return formatVnd(value);
}

// Số tiền ngắn cho thẻ và trục biểu đồ: "1,25 tỷ", "450 tr"
export function formatMoneyShort(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return formatCompactAmount(value, 2);
}

// Trang danh sách (Giao hàng, Trả hàng) bắt buộc có trang trong search: mở từ trang đầu
export const FIRST_PAGE = { page: 1, perPage: 10 } as const;
