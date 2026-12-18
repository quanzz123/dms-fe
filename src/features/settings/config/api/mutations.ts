import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { configKeys } from './queries';
import { updateOperationConfig } from './service';
import type { UpdateOperationConfigPayload } from './types';

export const updateOperationConfigMutation = mutationOptions({
  mutationFn: (data: UpdateOperationConfigPayload) => updateOperationConfig(data),
  onSettled: () => getQueryClient().invalidateQueries({ queryKey: configKeys.all })
});
