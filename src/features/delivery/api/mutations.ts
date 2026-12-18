import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { deliveryKeys } from './queries';
import { confirmAdminDelivery } from './services';

const invalidateDeliveryLists = () =>
  getQueryClient().invalidateQueries({ queryKey: deliveryKeys.lists() });

export const confirmDeliveryMutation = mutationOptions({
  mutationFn: (posInvoiceId: number) => confirmAdminDelivery(posInvoiceId),
  // Response là chi tiết giao mới nhất nên ghi thẳng vào cache, không cần gọi lại GET chi tiết
  onSuccess: (detail, posInvoiceId) => {
    getQueryClient().setQueryData(deliveryKeys.detail(posInvoiceId), detail);
  },
  onSettled: invalidateDeliveryLists
});
