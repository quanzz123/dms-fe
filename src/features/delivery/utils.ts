import { STATUS_TONE, type StatusTone } from '@/components/status-badge';
import { env } from '@/config/env';
import { formatTime } from '@/shared/utils';
import type { DeliveryStatus } from '@/constants';
import type { DeliveryItem } from './api/types';

// Link mở hoá đơn trên POS theo mã hoá đơn (ví dụ HD000558.01)
export function getPosInvoiceUrl(invoiceCode: string) {
  return `${env.posBaseUrl}/invoices?refer=${encodeURIComponent(invoiceCode)}`;
}

export function formatDeliveryTime(value?: string | Date | null) {
  if (!value) return '—';
  // Chuỗi chỉ có ngày (không có phần 'T' hoặc khoảng trắng + giờ) thì không có giờ để hiển thị
  if (typeof value === 'string' && !/[T ]\d{1,2}:\d{2}/.test(value)) return '--';
  return formatTime(value);
}

// Nhân viên giao của một đơn: tên người giao hiện tại, số người giao còn lại (hiện dạng +N) và danh sách tên đầy đủ
export function getDeliveryDriversSummary(delivery: Pick<DeliveryItem, 'driver' | 'drivers'>) {
  const drivers = delivery.drivers ?? [];
  return {
    name: delivery.driver?.fullName ?? '—',
    extraCount: Math.max(drivers.length - 1, 0),
    allNames: drivers.map((driver) => driver.fullName ?? '—').join(', ')
  };
}

interface StatusConfig {
  label: string;
  textClassName: string;
  tone: StatusTone;
}

export const DELIVERY_STATUS_CONFIG: Record<DeliveryStatus, StatusConfig> = {
  not_delivered: {
    label: 'Chưa giao',
    textClassName: 'text-muted-foreground',
    tone: STATUS_TONE.OTHER
  },
  delivering: {
    label: 'Đang giao',
    textClassName: 'text-primary',
    tone: STATUS_TONE.INFO
  },
  delivered: {
    label: 'Đã giao',
    textClassName: 'text-emerald-700',
    tone: STATUS_TONE.SUCCESS
  },
  failed: {
    label: 'Giao thất bại',
    textClassName: 'text-destructive',
    tone: STATUS_TONE.DANGER
  }
};

export function getDeliveryStatusConfig(status: DeliveryStatus) {
  return DELIVERY_STATUS_CONFIG[status];
}
