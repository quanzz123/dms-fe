import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import {
  getAnnouncement,
  getAnnouncementRecipients,
  getAnnouncements,
  getAnnouncementSummary,
  getStaffOptions,
  getSystemNotifications
} from './service';
import type { AnnouncementFilters, RecipientFilters, SystemLogFilters } from './types';

export const notificationKeys = {
  all: ['notifications'] as const,
  announcements: () => [...notificationKeys.all, 'announcements'] as const,
  announcementList: (filters: AnnouncementFilters) =>
    [...notificationKeys.announcements(), 'list', filters] as const,
  announcementSummary: () => [...notificationKeys.announcements(), 'summary'] as const,
  announcement: (id: number) => [...notificationKeys.announcements(), 'detail', id] as const,
  recipients: (id: number, filters: RecipientFilters) =>
    [...notificationKeys.announcements(), 'recipients', id, filters] as const,
  systemLog: (filters: SystemLogFilters) => [...notificationKeys.all, 'system', filters] as const,
  staff: () => [...notificationKeys.all, 'staff'] as const
};

export const announcementsQueryOptions = (filters: AnnouncementFilters) =>
  queryOptions({
    queryKey: notificationKeys.announcementList(filters),
    queryFn: () => getAnnouncements(filters),
    placeholderData: keepPreviousData
  });

export const announcementSummaryQueryOptions = () =>
  queryOptions({
    queryKey: notificationKeys.announcementSummary(),
    queryFn: getAnnouncementSummary
  });

export const announcementQueryOptions = (id: number) =>
  queryOptions({
    queryKey: notificationKeys.announcement(id),
    queryFn: () => getAnnouncement(id)
  });

export const announcementRecipientsQueryOptions = (id: number, filters: RecipientFilters) =>
  queryOptions({
    queryKey: notificationKeys.recipients(id, filters),
    queryFn: () => getAnnouncementRecipients(id, filters),
    placeholderData: keepPreviousData
  });

export const systemNotificationsQueryOptions = (filters: SystemLogFilters) =>
  queryOptions({
    queryKey: notificationKeys.systemLog(filters),
    queryFn: () => getSystemNotifications(filters),
    placeholderData: keepPreviousData
  });

const STAFF_STALE_MS = 5 * 60_000;

export const staffOptionsQueryOptions = () =>
  queryOptions({
    queryKey: notificationKeys.staff(),
    queryFn: getStaffOptions,
    staleTime: STAFF_STALE_MS
  });
