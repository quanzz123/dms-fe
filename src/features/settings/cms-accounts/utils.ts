import type { Account } from './api/types';

export const PRIMARY_ACCOUNT_LABEL = 'Admin tổng';

export function getPrimaryAccountLabel(account: Pick<Account, 'isPrimary'>): string | null {
  return account.isPrimary ? PRIMARY_ACCOUNT_LABEL : null;
}
