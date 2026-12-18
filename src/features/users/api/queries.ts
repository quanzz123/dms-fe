import { queryOptions } from '@tanstack/react-query';
import { getCurrentUser } from './service';
import type { User } from './types';

export type { User };

export const userKeys = {
  all: ['users'] as const,
  current: () => [...userKeys.all, 'me'] as const
};

export const currentUserQueryOptions = () =>
  queryOptions({
    queryKey: userKeys.current(),
    queryFn: getCurrentUser,
    staleTime: 5 * 60 * 1000
  });
