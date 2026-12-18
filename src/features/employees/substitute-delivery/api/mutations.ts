import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { delegationKeys } from './queries';
import {
  cancelDelegation,
  createDelegation,
  endEarlyDelegation,
  updateDelegation
} from './service';
import type { CreateDelegationPayload, UpdateDelegationPayload } from './types';

export const createDelegationMutation = mutationOptions({
  mutationFn: (data: CreateDelegationPayload) => createDelegation(data),
  onSettled: () => getQueryClient().invalidateQueries({ queryKey: delegationKeys.all })
});

export const updateDelegationMutation = mutationOptions({
  mutationFn: ({ id, data }: { id: number; data: UpdateDelegationPayload }) =>
    updateDelegation(id, data),
  onSettled: () => getQueryClient().invalidateQueries({ queryKey: delegationKeys.all })
});

export const endEarlyDelegationMutation = mutationOptions({
  mutationFn: (id: number) => endEarlyDelegation(id),
  onSettled: () => getQueryClient().invalidateQueries({ queryKey: delegationKeys.all })
});

export const cancelDelegationMutation = mutationOptions({
  mutationFn: (id: number) => cancelDelegation(id),
  onSettled: () => getQueryClient().invalidateQueries({ queryKey: delegationKeys.all })
});
