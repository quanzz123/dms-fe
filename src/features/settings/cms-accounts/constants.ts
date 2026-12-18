import type { AccountStatus } from './api/types';

export const ACCOUNT_STATUS_LABEL: Record<AccountStatus, string> = {
  active: 'Đang hoạt động',
  inactive: 'Ngừng hoạt động'
};

// Các trạng thái có thể chọn trong bộ lọc (ngoài "Tất cả")
export const ACCOUNT_FILTER_STATUSES: AccountStatus[] = ['active', 'inactive'];
