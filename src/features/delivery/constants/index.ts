import { STATUS_TONE, type StatusTone } from '@/components/status-badge';
import { POS_ORDER_STATUS, type PosOrderStatus } from '@/constants';

export const POS_ORDER_STATUS_LABEL: Record<PosOrderStatus, string> = {
  draft: 'Nháp',
  in_progress: 'Đang xử lý',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  undeliverable: 'Không giao được'
};

// Màu badge theo trạng thái đơn: hoàn thành xanh lá, đã huỷ đỏ; trạng thái còn lại dùng tone mặc định (xám)
export const POS_ORDER_STATUS_TONE: Partial<Record<PosOrderStatus, StatusTone>> = {
  [POS_ORDER_STATUS.COMPLETED]: STATUS_TONE.SUCCESS,
  [POS_ORDER_STATUS.CANCELLED]: STATUS_TONE.DANGER
};

// Bộ lọc trạng thái đơn trên danh sách chỉ cho phép 2 trạng thái
export const FILTERABLE_POS_ORDER_STATUS = {
  COMPLETED: POS_ORDER_STATUS.COMPLETED,
  CANCELLED: POS_ORDER_STATUS.CANCELLED
} as const;
