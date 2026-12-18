import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getMission, getMissionAssignments, getMissionUserOptions, getMissions } from './service';
import type { MissionAssignmentFilters, MissionFilters } from './types';

export const missionKeys = {
  all: ['mission'] as const,
  lists: () => [...missionKeys.all, 'list'] as const,
  list: (filters: MissionFilters) => [...missionKeys.lists(), filters] as const,
  assignments: () => [...missionKeys.all, 'assignments'] as const,
  assignmentList: (filters: MissionAssignmentFilters) =>
    [...missionKeys.assignments(), filters] as const,
  details: () => [...missionKeys.all, 'detail'] as const,
  detail: (id: number) => [...missionKeys.details(), id] as const,
  userOptions: () => [...missionKeys.all, 'user-options'] as const
};

export const missionsQueryOptions = (filters: MissionFilters = {}) =>
  queryOptions({
    queryKey: missionKeys.list(filters),
    queryFn: () => getMissions(filters),
    placeholderData: keepPreviousData
  });

export const missionAssignmentsQueryOptions = (filters: MissionAssignmentFilters = {}) =>
  queryOptions({
    queryKey: missionKeys.assignmentList(filters),
    queryFn: () => getMissionAssignments(filters),
    placeholderData: keepPreviousData
  });

export const missionQueryOptions = (id: number) =>
  queryOptions({
    queryKey: missionKeys.detail(id),
    queryFn: () => getMission(id)
  });

export const missionUserOptionsQueryOptions = () =>
  queryOptions({
    queryKey: missionKeys.userOptions(),
    queryFn: getMissionUserOptions
  });
