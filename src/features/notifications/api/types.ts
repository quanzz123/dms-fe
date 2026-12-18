import type {
  AnnouncementAudience,
  AnnouncementStatus,
  NotificationRef,
  PushStatus,
  SystemNotificationType
} from '../constants';

export interface PageMeta {
  total: number;
  limit: number;
  offset: number;
}

export interface Page<T> {
  items: T[];
  meta: PageMeta;
}

export interface NotificationAttachment {
  mediaId: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  url: string;
}

export interface AnnouncementCreator {
  userId: number;
  fullName: string | null;
}

// Một dòng của GET admin/announcements
export interface Announcement {
  id: number;
  title: string;
  audience: AnnouncementAudience;
  status: AnnouncementStatus;
  scheduledAt: string | null;
  sentAt: string | null;
  recipientCount: number | null;
  readCount: number;
  attachmentCount: number;
  createdBy: AnnouncementCreator | null;
  createdAt: string;
}

export interface AnnouncementTarget {
  userId: number;
  fullName: string | null;
}

export interface AnnouncementPush {
  sent: number;
  pending: number;
  failed: number;
  skipped: number;
}

// GET admin/announcements/:id
export interface AnnouncementDetail extends Announcement {
  body: string;
  targets: AnnouncementTarget[];
  attachments: NotificationAttachment[];
  push: AnnouncementPush;
  updatedAt: string;
}

// GET admin/announcements/summary
export interface AnnouncementSummary {
  draft: number;
  scheduled: number;
  sent: number;
  nextScheduledAt: string | null;
  sentLast30Days: number;
  readRateLast30Days: number | null;
  audienceSizes: { all: number; sale: number; driver: number };
}

// GET admin/announcements/:id/recipients
export interface AnnouncementRecipient {
  userId: number;
  fullName: string | null;
  role: string | null;
  readAt: string | null;
  pushStatus: PushStatus;
  pushError: string | null;
}

// GET admin/notifications (nhật ký thông báo hệ thống)
export interface SystemNotification {
  id: number;
  type: SystemNotificationType;
  title: string;
  body: string;
  recipient: { id: number; fullName: string | null; role: string | null };
  refType: NotificationRef | null;
  refId: number | null;
  data: Record<string, unknown> | null;
  isRead: boolean;
  readAt: string | null;
  pushStatus: PushStatus;
  pushError: string | null;
  pushedAt: string | null;
  createdAt: string;
}

export interface AnnouncementFilters {
  limit?: number;
  offset?: number;
  status?: AnnouncementStatus;
  audience?: AnnouncementAudience;
  search?: string;
  from?: string;
  to?: string;
}

export interface RecipientFilters {
  limit?: number;
  offset?: number;
  read?: boolean;
  search?: string;
}

export interface SystemLogFilters {
  limit?: number;
  offset?: number;
  type?: SystemNotificationType;
  pushStatus?: PushStatus;
  userId?: number;
  read?: boolean;
  search?: string;
  from?: string;
  to?: string;
}

// Body của POST / PUT admin/announcements (PUT thay toàn bộ)
export interface SaveAnnouncementPayload {
  title: string;
  body: string;
  audience: AnnouncementAudience;
  userIds?: number[];
  mediaIds?: number[];
  // ISO 8601 kèm múi giờ; null là nháp
  scheduledAt?: string | null;
}

// Tệp vừa tải lên (POST /media/upload-multiple)
export interface UploadedMedia {
  id: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  secureUrl: string;
}

export interface UserOption {
  id: number;
  fullName: string;
}
