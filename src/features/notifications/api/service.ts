import { apiClient } from '@/lib/api-client';
import { USER_ROLE } from '@/constants';
import type {
  Announcement,
  AnnouncementDetail,
  AnnouncementFilters,
  AnnouncementRecipient,
  AnnouncementSummary,
  Page,
  RecipientFilters,
  SaveAnnouncementPayload,
  SystemLogFilters,
  SystemNotification,
  UploadedMedia,
  UserOption
} from './types';

const BASE = 'admin/announcements';

export function getAnnouncements(filters: AnnouncementFilters = {}) {
  return apiClient<Page<Announcement>>({ method: 'GET', url: BASE, params: filters });
}

export function getAnnouncementSummary() {
  return apiClient<AnnouncementSummary>({ method: 'GET', url: `${BASE}/summary` });
}

export function getAnnouncement(id: number) {
  return apiClient<AnnouncementDetail>({ method: 'GET', url: `${BASE}/${id}` });
}

export function getAnnouncementRecipients(id: number, filters: RecipientFilters = {}) {
  return apiClient<Page<AnnouncementRecipient>>({
    method: 'GET',
    url: `${BASE}/${id}/recipients`,
    params: filters
  });
}

export function createAnnouncement(data: SaveAnnouncementPayload) {
  return apiClient<AnnouncementDetail>({ method: 'POST', url: BASE, data });
}

export function updateAnnouncement(id: number, data: SaveAnnouncementPayload) {
  return apiClient<AnnouncementDetail>({ method: 'PUT', url: `${BASE}/${id}`, data });
}

export function deleteAnnouncement(id: number) {
  return apiClient<{ message: string }>({ method: 'DELETE', url: `${BASE}/${id}` });
}

export function sendAnnouncement(id: number) {
  return apiClient<AnnouncementDetail>({ method: 'POST', url: `${BASE}/${id}/send` });
}

export function unscheduleAnnouncement(id: number) {
  return apiClient<AnnouncementDetail>({ method: 'POST', url: `${BASE}/${id}/unschedule` });
}

export function getSystemNotifications(filters: SystemLogFilters = {}) {
  return apiClient<Page<SystemNotification>>({
    method: 'GET',
    url: 'admin/notifications',
    params: filters
  });
}

// Tải tệp đính kèm lên ngay khi chọn; thông báo chỉ giữ mediaId
export async function uploadAttachments(files: File[]) {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  formData.append('purpose', 'general');
  const response = await apiClient<Page<UploadedMedia> | UploadedMedia[]>({
    method: 'POST',
    url: '/media/upload-multiple',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return Array.isArray(response) ? response : response.items;
}

async function getUsersByRole(role: string): Promise<UserOption[]> {
  const response = await apiClient<UserOption[] | { items: UserOption[] }>({
    method: 'GET',
    url: '/users/no-pagination',
    params: { role }
  });
  return Array.isArray(response) ? response : (response?.items ?? []);
}

// Nhân viên đang hoạt động, chia nhóm để chọn người nhận
export async function getStaffOptions() {
  const [sales, drivers] = await Promise.all([
    getUsersByRole(USER_ROLE.SALE),
    getUsersByRole(USER_ROLE.DRIVER)
  ]);
  return { sales, drivers };
}
