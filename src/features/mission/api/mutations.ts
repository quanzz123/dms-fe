import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { missionKeys } from './queries';
import { cancelMission, createMission, createMissionsBulk, updateMission } from './service';
import type {
  CreateMissionPayload,
  CreateMissionsBulkPayload,
  UpdateMissionPayload
} from './types';

const invalidateMissions = () => getQueryClient().invalidateQueries({ queryKey: missionKeys.all });

export const createMissionMutation = mutationOptions({
  mutationFn: (data: CreateMissionPayload) => createMission(data),
  onSettled: invalidateMissions
});

export const createMissionsBulkMutation = mutationOptions({
  mutationFn: (data: CreateMissionsBulkPayload) => createMissionsBulk(data),
  onSettled: invalidateMissions
});

export const updateMissionMutation = mutationOptions({
  mutationFn: ({ id, data }: { id: number; data: UpdateMissionPayload }) => updateMission(id, data),
  onSettled: invalidateMissions
});

export const cancelMissionMutation = mutationOptions({
  mutationFn: (id: number) => cancelMission(id),
  onSettled: invalidateMissions
});
