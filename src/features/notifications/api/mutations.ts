import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { notificationKeys } from './queries';
import {
  createAnnouncement,
  deleteAnnouncement,
  sendAnnouncement,
  unscheduleAnnouncement,
  updateAnnouncement,
  uploadAttachments
} from './service';
import type { SaveAnnouncementPayload } from './types';

const invalidateAnnouncements = () =>
  getQueryClient().invalidateQueries({ queryKey: notificationKeys.announcements() });

// Lưu: có id là sửa (PUT thay toàn bộ), không có là tạo mới
export const saveAnnouncementMutation = mutationOptions({
  mutationFn: ({ id, values }: { id?: number; values: SaveAnnouncementPayload }) =>
    id ? updateAnnouncement(id, values) : createAnnouncement(values),
  onSettled: invalidateAnnouncements
});

export const sendAnnouncementMutation = mutationOptions({
  mutationFn: (id: number) => sendAnnouncement(id),
  onSettled: invalidateAnnouncements
});

export const unscheduleAnnouncementMutation = mutationOptions({
  mutationFn: (id: number) => unscheduleAnnouncement(id),
  onSettled: invalidateAnnouncements
});

export const deleteAnnouncementMutation = mutationOptions({
  mutationFn: (id: number) => deleteAnnouncement(id),
  onSettled: invalidateAnnouncements
});

export const uploadAttachmentsMutation = mutationOptions({
  mutationFn: (files: File[]) => uploadAttachments(files)
});
