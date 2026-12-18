import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { updateReturnRequest } from './service';
import { returnKeys } from './queries';
import type { UpdateReturnRequestPayload } from './types';

const invalidateReturnRequests = () =>
  getQueryClient().invalidateQueries({ queryKey: returnKeys.all });

export const updateReturnRequestMutation = mutationOptions({
  mutationFn: ({ id, values }: { id: number; values: UpdateReturnRequestPayload }) =>
    updateReturnRequest(id, values),
  onSettled: invalidateReturnRequests
});
