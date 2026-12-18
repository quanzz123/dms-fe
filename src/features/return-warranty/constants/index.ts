import {
  RETURN_KIND,
  RETURN_STATUS,
  USER_ROLE,
  type ReturnKind,
  type ReturnStatus
} from '@/constants';
import type { SenderRole } from '../api/types';

export const RETURN_KIND_LABEL: Record<ReturnKind, string> = {
  [RETURN_KIND.RETURN]: 'Trả hàng',
  [RETURN_KIND.WARRANTY]: 'Bảo hành'
};

export const RETURN_STATUS_LABEL: Record<ReturnStatus, string> = {
  [RETURN_STATUS.PENDING]: 'Chờ xử lý',
  [RETURN_STATUS.PROCESSED]: 'Đã xử lý',
  [RETURN_STATUS.REJECTED]: 'Từ chối'
};

export const SENDER_ROLE_LABEL: Record<SenderRole, string> = {
  [USER_ROLE.SALE]: 'NV kinh doanh',
  [USER_ROLE.DRIVER]: 'NV giao hàng'
};
