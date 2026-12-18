import { USER_ROLE } from '@/constants';
import { STATUS_TONE, type StatusTone } from '@/components/status-badge';

// Đối tượng nhận của thông báo nội bộ (audience)
export const ANNOUNCEMENT_AUDIENCE = {
  ALL: 'all',
  SALE: 'sale',
  DRIVER: 'driver',
  USERS: 'users'
} as const;
export type AnnouncementAudience =
  (typeof ANNOUNCEMENT_AUDIENCE)[keyof typeof ANNOUNCEMENT_AUDIENCE];

// Trạng thái của thông báo nội bộ
export const ANNOUNCEMENT_STATUS = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  SENT: 'sent'
} as const;
export type AnnouncementStatus = (typeof ANNOUNCEMENT_STATUS)[keyof typeof ANNOUNCEMENT_STATUS];

// Trạng thái push của một thông báo tới một người
export const PUSH_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  FAILED: 'failed',
  SKIPPED: 'skipped'
} as const;
export type PushStatus = (typeof PUSH_STATUS)[keyof typeof PUSH_STATUS];

// Loại thông báo hệ thống (mọi loại trừ announcement), theo dms-api schemas/constants.ts
export const SYSTEM_NOTIFICATION_TYPE = {
  RETURN_REQUEST_DECIDED: 'return_request_decided',
  RETURN_SLIP_CREATED: 'return_slip_created',
  DELEGATION_CREATED: 'delegation_created',
  DELEGATION_UPDATED: 'delegation_updated',
  DELEGATION_CANCELLED: 'delegation_cancelled',
  DELEGATION_ENDED_EARLY: 'delegation_ended_early',
  DELEGATION_ENDED_LOCKED: 'delegation_ended_locked',
  VISIT_REVIEWED: 'visit_reviewed',
  KPI_TARGET_SET: 'kpi_target_set',
  DELIVERY_DELIVERED: 'delivery_delivered',
  DELIVERY_ORDER_REPLACED: 'delivery_order_replaced',
  DELIVERY_ORDER_CANCELLED: 'delivery_order_cancelled',
  DELIVERY_DELIVERED_CANCELLED: 'delivery_delivered_cancelled',
  TASK_ASSIGNED: 'task_assigned',
  TASK_UPDATED: 'task_updated',
  TASK_CANCELLED: 'task_cancelled',
  TASK_DUE_SOON: 'task_due_soon',
  TASK_OVERDUE: 'task_overdue',
  CUSTOMER_TRANSFERRED_IN: 'customer_transferred_in',
  CUSTOMER_TRANSFERRED_OUT: 'customer_transferred_out'
} as const;
export type SystemNotificationType =
  (typeof SYSTEM_NOTIFICATION_TYPE)[keyof typeof SYSTEM_NOTIFICATION_TYPE];

// Bản ghi mà thông báo hệ thống trỏ tới (refType)
export const NOTIFICATION_REF = {
  RETURN_REQUEST: 'return_request',
  DELEGATION: 'delegation',
  VISIT: 'visit',
  KPI_TARGET: 'kpi_target',
  ORDER: 'order',
  TASK: 'task'
} as const;
export type NotificationRef = (typeof NOTIFICATION_REF)[keyof typeof NOTIFICATION_REF];

export const ANNOUNCEMENT_TITLE_MAX = 200;
export const ANNOUNCEMENT_BODY_MAX = 5000;
export const ANNOUNCEMENT_MAX_USERS = 500;
export const ANNOUNCEMENT_MAX_ATTACHMENTS = 10;
export const ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;
// Nhật ký hệ thống: API cho tối đa 92 ngày, mặc định 30 ngày gần nhất
export const SYSTEM_LOG_MAX_DAYS = 92;
export const SYSTEM_LOG_DEFAULT_DAYS = 30;
// Giờ hẹn phải sau hiện tại ít nhất 1 phút (NOTIFICATION_006)
export const SCHEDULE_MIN_LEAD_MS = 60_000;
// Push trên app chỉ hiện 200 ký tự đầu của nội dung (docs notification-api mục 4)
export const PUSH_BODY_PREVIEW_LENGTH = 200;

export const AUDIENCE_LABEL: Record<AnnouncementAudience, string> = {
  [ANNOUNCEMENT_AUDIENCE.ALL]: 'Tất cả nhân viên',
  [ANNOUNCEMENT_AUDIENCE.SALE]: 'NV kinh doanh',
  [ANNOUNCEMENT_AUDIENCE.DRIVER]: 'NV giao hàng',
  [ANNOUNCEMENT_AUDIENCE.USERS]: 'Chọn người nhận'
};

export const AUDIENCE_HINT: Record<AnnouncementAudience, string> = {
  [ANNOUNCEMENT_AUDIENCE.ALL]: 'Sale và giao hàng đang hoạt động',
  [ANNOUNCEMENT_AUDIENCE.SALE]: 'Mọi Sale đang hoạt động',
  [ANNOUNCEMENT_AUDIENCE.DRIVER]: 'Mọi NV giao hàng đang hoạt động',
  [ANNOUNCEMENT_AUDIENCE.USERS]: 'Tự chọn từng người'
};

export const ANNOUNCEMENT_STATUS_LABEL: Record<AnnouncementStatus, string> = {
  [ANNOUNCEMENT_STATUS.DRAFT]: 'Nháp',
  [ANNOUNCEMENT_STATUS.SCHEDULED]: 'Hẹn giờ',
  [ANNOUNCEMENT_STATUS.SENT]: 'Đã gửi'
};

export const ANNOUNCEMENT_STATUS_TONE: Record<AnnouncementStatus, StatusTone> = {
  [ANNOUNCEMENT_STATUS.DRAFT]: STATUS_TONE.OTHER,
  [ANNOUNCEMENT_STATUS.SCHEDULED]: STATUS_TONE.INFO,
  [ANNOUNCEMENT_STATUS.SENT]: STATUS_TONE.SUCCESS
};

export const PUSH_STATUS_LABEL: Record<PushStatus, string> = {
  [PUSH_STATUS.PENDING]: 'Đang chờ',
  [PUSH_STATUS.SENT]: 'Đã gửi',
  [PUSH_STATUS.FAILED]: 'Gửi lỗi',
  [PUSH_STATUS.SKIPPED]: 'Không gửi'
};

export const PUSH_STATUS_TONE: Record<PushStatus, StatusTone> = {
  [PUSH_STATUS.PENDING]: STATUS_TONE.WARNING,
  [PUSH_STATUS.SENT]: STATUS_TONE.SUCCESS,
  [PUSH_STATUS.FAILED]: STATUS_TONE.DANGER,
  [PUSH_STATUS.SKIPPED]: STATUS_TONE.OTHER
};

export const ROLE_LABEL: Record<string, string> = {
  [USER_ROLE.SALE]: 'NV kinh doanh',
  [USER_ROLE.DRIVER]: 'NV giao hàng',
  [USER_ROLE.ADMIN]: 'Quản trị'
};

export const SYSTEM_TYPE_LABEL: Record<SystemNotificationType, string> = {
  [SYSTEM_NOTIFICATION_TYPE.RETURN_REQUEST_DECIDED]: 'Phiếu trả hàng được xử lý',
  [SYSTEM_NOTIFICATION_TYPE.RETURN_SLIP_CREATED]: 'Khách có phiếu trả trên POS',
  [SYSTEM_NOTIFICATION_TYPE.DELEGATION_CREATED]: 'Được giao đi thay',
  [SYSTEM_NOTIFICATION_TYPE.DELEGATION_UPDATED]: 'Lịch đi thay thay đổi',
  [SYSTEM_NOTIFICATION_TYPE.DELEGATION_CANCELLED]: 'Huỷ đi thay',
  [SYSTEM_NOTIFICATION_TYPE.DELEGATION_ENDED_EARLY]: 'Kết thúc đi thay sớm',
  [SYSTEM_NOTIFICATION_TYPE.DELEGATION_ENDED_LOCKED]: 'Đi thay kết thúc do khoá TK',
  [SYSTEM_NOTIFICATION_TYPE.VISIT_REVIEWED]: 'Lượt ghé được đánh giá',
  [SYSTEM_NOTIFICATION_TYPE.KPI_TARGET_SET]: 'Đặt mục tiêu KPI',
  [SYSTEM_NOTIFICATION_TYPE.DELIVERY_DELIVERED]: 'Đơn đã giao',
  [SYSTEM_NOTIFICATION_TYPE.DELIVERY_ORDER_REPLACED]: 'Đơn được thay thế',
  [SYSTEM_NOTIFICATION_TYPE.DELIVERY_ORDER_CANCELLED]: 'Đơn bị huỷ',
  [SYSTEM_NOTIFICATION_TYPE.DELIVERY_DELIVERED_CANCELLED]: 'Đơn đã giao bị huỷ',
  [SYSTEM_NOTIFICATION_TYPE.TASK_ASSIGNED]: 'Giao nhiệm vụ',
  [SYSTEM_NOTIFICATION_TYPE.TASK_UPDATED]: 'Nhiệm vụ thay đổi',
  [SYSTEM_NOTIFICATION_TYPE.TASK_CANCELLED]: 'Huỷ nhiệm vụ',
  [SYSTEM_NOTIFICATION_TYPE.TASK_DUE_SOON]: 'Nhiệm vụ sắp đến hạn',
  [SYSTEM_NOTIFICATION_TYPE.TASK_OVERDUE]: 'Nhiệm vụ quá hạn',
  [SYSTEM_NOTIFICATION_TYPE.CUSTOMER_TRANSFERRED_IN]: 'Nhận khách chuyển tuyến',
  [SYSTEM_NOTIFICATION_TYPE.CUSTOMER_TRANSFERRED_OUT]: 'Khách chuyển sang tuyến khác'
};

// Nhóm loại trong ô chọn và màu badge theo nhóm
export const SYSTEM_TYPE_GROUPS: {
  label: string;
  tone: StatusTone;
  types: SystemNotificationType[];
}[] = [
  {
    label: 'Đơn hàng',
    tone: STATUS_TONE.INFO,
    types: [
      SYSTEM_NOTIFICATION_TYPE.DELIVERY_DELIVERED,
      SYSTEM_NOTIFICATION_TYPE.DELIVERY_ORDER_REPLACED,
      SYSTEM_NOTIFICATION_TYPE.DELIVERY_ORDER_CANCELLED,
      SYSTEM_NOTIFICATION_TYPE.DELIVERY_DELIVERED_CANCELLED
    ]
  },
  {
    label: 'Trả hàng',
    tone: STATUS_TONE.WARNING,
    types: [
      SYSTEM_NOTIFICATION_TYPE.RETURN_REQUEST_DECIDED,
      SYSTEM_NOTIFICATION_TYPE.RETURN_SLIP_CREATED
    ]
  },
  {
    label: 'Đi thay',
    tone: STATUS_TONE.OTHER,
    types: [
      SYSTEM_NOTIFICATION_TYPE.DELEGATION_CREATED,
      SYSTEM_NOTIFICATION_TYPE.DELEGATION_UPDATED,
      SYSTEM_NOTIFICATION_TYPE.DELEGATION_CANCELLED,
      SYSTEM_NOTIFICATION_TYPE.DELEGATION_ENDED_EARLY,
      SYSTEM_NOTIFICATION_TYPE.DELEGATION_ENDED_LOCKED
    ]
  },
  {
    label: 'Nhiệm vụ',
    tone: STATUS_TONE.DANGER,
    types: [
      SYSTEM_NOTIFICATION_TYPE.TASK_ASSIGNED,
      SYSTEM_NOTIFICATION_TYPE.TASK_UPDATED,
      SYSTEM_NOTIFICATION_TYPE.TASK_CANCELLED,
      SYSTEM_NOTIFICATION_TYPE.TASK_DUE_SOON,
      SYSTEM_NOTIFICATION_TYPE.TASK_OVERDUE
    ]
  },
  {
    label: 'Tuyến và KPI',
    tone: STATUS_TONE.SUCCESS,
    types: [SYSTEM_NOTIFICATION_TYPE.VISIT_REVIEWED, SYSTEM_NOTIFICATION_TYPE.KPI_TARGET_SET]
  },
  {
    label: 'Chuyển tuyến',
    tone: STATUS_TONE.INFO,
    types: [
      SYSTEM_NOTIFICATION_TYPE.CUSTOMER_TRANSFERRED_IN,
      SYSTEM_NOTIFICATION_TYPE.CUSTOMER_TRANSFERRED_OUT
    ]
  }
];
