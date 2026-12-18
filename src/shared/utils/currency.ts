import { DISCOUNT_TYPE, type DiscountType } from '@/constants';

const vndFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

// Ví dụ: 1500000 -> '1.500.000' (không kèm ký hiệu ₫)
export function formatVnd(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  return vndFormatter.format(Number(value));
}

const COMPACT_AMOUNT_UNITS = [
  { threshold: 1_000_000_000, label: 'tỷ' },
  { threshold: 1_000_000, label: 'tr' }
];

// Rút gọn số tiền theo đơn vị tỷ / triệu, tối đa `fractionDigits` chữ số thập phân.
// Ví dụ: 1_250_000_000 -> '1,25 tỷ', 450_000_000 -> '450 tr', 850_000 -> '850.000 đ'
export function formatCompactAmount(value: number, fractionDigits = 2): string {
  const formatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: fractionDigits });
  const unit = COMPACT_AMOUNT_UNITS.find(({ threshold }) => Math.abs(value) >= threshold);
  if (!unit) return `${formatter.format(value)} đ`;

  return `${formatter.format(value / unit.threshold)} ${unit.label}`;
}

// Giá trị chiết khấu: phần trăm hiển thị "10%", số tiền hiển thị như formatVnd, không có chiết khấu hiển thị 0
export function formatDiscount(
  type: DiscountType | null | undefined,
  value: number | null | undefined
): string {
  if (!type) return formatVnd(0);
  return type === DISCOUNT_TYPE.PERCENT ? `${value ?? 0}%` : formatVnd(value ?? 0);
}
