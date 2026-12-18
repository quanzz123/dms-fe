const TIME_ZONE = 'Asia/Ho_Chi_Minh';

type DateInput = string | number | Date | null | undefined;

const partsFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

function getParts(value: DateInput) {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const parts = partsFormatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return {
    day: part('day'),
    month: part('month'),
    year: part('year'),
    hour: part('hour'),
    minute: part('minute')
  };
}

// Ví dụ: 15/10/2025
export function formatDate(value: DateInput): string {
  const p = getParts(value);
  return p ? `${p.day}/${p.month}/${p.year}` : '—';
}

// Ví dụ: 15/10
export function formatDayMonth(value: DateInput): string {
  const p = getParts(value);
  return p ? `${p.day}/${p.month}` : '—';
}

// Ví dụ: 08:30
export function formatTime(value: DateInput): string {
  const p = getParts(value);
  return p ? `${p.hour}:${p.minute}` : '—';
}

// Ví dụ: 15/10/2025 08:30
export function formatDateTime(value: DateInput): string {
  const p = getParts(value);
  return p ? `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}` : '—';
}

// Ví dụ: 15/10/2025 08:30 (hoặc 15/10/2025 · 08:30 khi truyền separator ' · ')
export function formatShortDateTime(value: DateInput, separator = ' '): string {
  const p = getParts(value);
  return p ? `${p.day}/${p.month}/${p.year}${separator}${p.hour}:${p.minute}` : '—';
}

// Ngày gửi lên API / URL, dạng YYYY-MM-DD theo lịch local
export function toDateParam(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
