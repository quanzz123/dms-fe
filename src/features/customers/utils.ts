import { formatCompactAmount as formatCompact } from '@/shared/utils';

const currencyFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

export function formatCurrency(value: number | null): string {
  return value === null ? '—' : `${currencyFormatter.format(value)}`;
}

// Format số tiền (bỏ phần thập phân); số âm hiển thị là "dư".
// Ví dụ: 1500000 -> '1.500.000 đ', -200000 -> 'dư 200.000 đ'
export function formatDebtAmount(value: number): string {
  return value < 0 ? `dư ${formatCurrency(Math.abs(value))}` : formatCurrency(value);
}

// Rút gọn số tiền theo đơn vị tỷ / triệu, tối đa `fractionDigits` chữ số thập phân.
// Ví dụ: 1_250_000_000 -> '1,25 tỷ', 450_000_000 -> '450 tr', 850_000 -> '850.000 đ'
export function formatCompactAmount(value: number, fractionDigits = 0): string {
  if (value < 0) return `dư ${formatCompact(Math.abs(value), fractionDigits)}`;
  return formatCompact(value, fractionDigits);
}

export function getVisitedBadgeClass(count: number | null | undefined): string {
  if (!count) {
    return 'bg-muted text-muted-foreground';
  }
  return 'bg-muted text-foreground';
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Tính khoảng cách số ngày giữa 2 mốc thời gian (mặc định so với ngày hiện tại).
 * Chuẩn hóa về đầu ngày (00:00:00) theo lịch để tính chính xác khoảng cách số ngày.
 *
 * @param from Ngày bắt đầu (string | Date | null | undefined)
 * @param to Ngày kết thúc (string | Date | null | undefined, mặc định: thời điểm hiện tại)
 * @param options.absolute Có lấy giá trị tuyệt đối hay không (mặc định: true)
 * @returns Số ngày chênh lệch, hoặc null nếu dữ liệu ngày không hợp lệ
 */
export function getDaysDiff(
  from: string | Date | null | undefined,
  to: string | Date | null | undefined = new Date(),
  options: { absolute?: boolean } = { absolute: true }
): number | null {
  if (!from || !to) return null;

  const fromDate = typeof from === 'string' ? new Date(from) : from;
  const toDate = typeof to === 'string' ? new Date(to) : to;

  if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    return null;
  }

  // Chuẩn hóa về đầu ngày UTC để tính đúng số ngày lịch
  const fromUtc = Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const toUtc = Date.UTC(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());

  const diffDays = Math.round((toUtc - fromUtc) / MS_PER_DAY);

  return options.absolute ? Math.abs(diffDays) : diffDays;
}

/** Số ngày từ lần ghé gần nhất đến hiện tại. Trả về null nếu chưa từng ghé. */
export function getDaysSinceLastVisit(value: string | null, now: Date = new Date()): number | null {
  return getDaysDiff(value, now);
}

/** Màu chữ theo số ngày chưa ghé: >100 ngày xám nhạt, >30 ngày cam đậm, còn lại mặc định. */
export function getStaleVisitClasses(days: number | null): { date: string; days: string } {
  if (days !== null && days > 100) {
    return { date: 'text-muted-foreground', days: 'text-muted-foreground' };
  }
  if (days !== null && days > 30) {
    return { date: 'text-amber-700', days: 'text-amber-600' };
  }
  return { date: 'text-foreground', days: 'text-muted-foreground' };
}

/** Lấy phần đầu tiên trước dấu phẩy của địa chỉ đầy đủ. Ví dụ: "12 Nguyễn Trãi, P.2, Q.5" -> "12 Nguyễn Trãi" */
export function getFirstAddressPart(fullAddress: string | null | undefined): string {
  if (!fullAddress) return '';
  return fullAddress.split(',')[0].trim();
}
