import type { ReturnRequestSender } from './api/types';
import { SENDER_ROLE_LABEL } from './constants';

// Ví dụ: Sale, NV giao hàng
export function formatSenderMeta(sender: ReturnRequestSender): string {
  return SENDER_ROLE_LABEL[sender.role] ?? '';
}
