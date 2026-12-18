import { DELEGATION_STATUS } from '@/constants';
import type { Delegation } from './api/types';

// Lượt còn hiệu lực hoặc sắp tới mới chiếm lịch của sale nghỉ
export function isOpenDelegation({ status }: Pick<Delegation, 'status'>) {
  return status === DELEGATION_STATUS.UPCOMING || status === DELEGATION_STATUS.ACTIVE;
}

export function isOverlapping(
  delegation: Pick<Delegation, 'fromDate' | 'toDate'>,
  range: { fromDate: string; toDate: string }
) {
  return delegation.fromDate <= range.toDate && delegation.toDate >= range.fromDate;
}
