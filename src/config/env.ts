const parseTimeout = (value: string | undefined) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30000;
};

const resolveApiBaseUrl = (value: string) => {
  if (typeof window !== 'undefined' || /^https?:\/\//.test(value)) {
    return value;
  }

  const origin =
    import.meta.env.VITE_API_ORIGIN ||
    process.env.VITE_API_ORIGIN ||
    `http://localhost:${process.env.PORT || 3000}`;

  return `${origin}${value.startsWith('/') ? value : `/${value}`}`;
};

export const env = {
  apiBaseUrl: resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL || '/api'),
  apiTimeoutMs: parseTimeout(import.meta.env.VITE_API_TIMEOUT_MS),
  // Địa chỉ trang POS, dùng để mở hoá đơn trên POS
  posBaseUrl: (import.meta.env.VITE_POS_BASE_URL || 'https://pos.wowup.asia').replace(/\/+$/, '')
} as const;
