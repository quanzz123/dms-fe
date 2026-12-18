const dayNames = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

export function formatRouteDate(dateStr?: string) {
  if (!dateStr) return '—';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = Number(parts[0]);
      const month = Number(parts[1]);
      const day = Number(parts[2]);
      const d = new Date(year, month - 1, day);
      return `${dayNames[d.getDay()]}, ${day}/${month}/${year}`;
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return `${dayNames[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}

export function formatAmount(value?: number | null) {
  if (value === null || value === undefined) return '—';
  const format = (n: number, maximumFractionDigits: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'decimal', maximumFractionDigits }).format(n);
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${format(value / 1_000_000_000, 2)} tỷ`;
  if (abs >= 1_000_000) return `${format(value / 1_000_000, 2)} tr`;
  return format(value, 0);
}

// Lấy phần địa chỉ trước dấu phẩy đầu tiên (không có dấu phẩy thì lấy cả chuỗi)
export function getShortAddress(address?: string | null) {
  if (!address) return '';
  return address.split(',')[0].trim();
}

// 'YYYY-MM-DD' -> Date local, trả về undefined nếu không hợp lệ
export function parseDateParam(value?: string) {
  if (!value) return undefined;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return isNaN(date.getTime()) ? undefined : date;
}
