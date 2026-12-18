// Nơi duy nhất khai báo các giá trị enum dùng chung giữa nhiều feature (BE trả về / FE gửi lên).
// BE đổi giá trị thì chỉ sửa ở đây; nơi khác dùng ROUTE_STATUS.ENDED, ...
// Enum chỉ thuộc về một feature thì vẫn khai báo trong constants của feature đó.

// Vai trò của user phía BE (query param `role` của GET /users...)
export const USER_ROLE = {
  ADMIN: 'admin',
  SALE: 'sale',
  DRIVER: 'driver'
} as const;
export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

// Trạng thái tuyến trong ngày
export const ROUTE_STATUS = {
  ENDED: 'ended',
  IN_PROGRESS: 'in_progress',
  NOT_STARTED: 'not_started'
} as const;
export type RouteStatus = (typeof ROUTE_STATUS)[keyof typeof ROUTE_STATUS];

// Cách tuyến kết thúc (chỉ có khi status = ended)
export const ROUTE_END_KIND = {
  COMPLETED: 'completed',
  BY_SALE: 'by_sale',
  BY_SYSTEM: 'by_system'
} as const;
export type RouteEndKind = (typeof ROUTE_END_KIND)[keyof typeof ROUTE_END_KIND];

// Kiểu lịch của tuyến
export const ROUTE_SCHEDULE_TYPE = {
  RECURRING: 'recurring',
  CUSTOM: 'custom'
} as const;
export type RouteScheduleType = (typeof ROUTE_SCHEDULE_TYPE)[keyof typeof ROUTE_SCHEDULE_TYPE];

// Chu kỳ lặp, chỉ có khi scheduleType = recurring
export const ROUTE_RECURRENCE = {
  WEEKLY: 'weekly',
  BIWEEKLY: 'biweekly',
  MONTHLY: 'monthly'
} as const;
export type RouteRecurrence = (typeof ROUTE_RECURRENCE)[keyof typeof ROUTE_RECURRENCE];

// Trạng thái của một điểm ghé trong tuyến
export const STOP_STATUS = {
  NOT_VISITED: 'not_visited',
  VISITING: 'visiting',
  VISITED: 'visited',
  GPS_EXCEPTION: 'gps_exception',
  SKIPPED: 'skipped'
} as const;
export type StopStatus = (typeof STOP_STATUS)[keyof typeof STOP_STATUS];

// Vị trí check-in so với toạ độ khách hàng
export const GPS_STATUS = {
  INSIDE: 'inside',
  OUTSIDE: 'outside',
  WEAK: 'weak',
  CUSTOMER_WITHOUT_LOCATION: 'customer_without_location'
} as const;
export type GpsStatus = (typeof GPS_STATUS)[keyof typeof GPS_STATUS];

// Trạng thái của một lượt giao thay, tính theo ngày hôm nay
export const DELEGATION_STATUS = {
  UPCOMING: 'upcoming',
  ACTIVE: 'active',
  ENDED: 'ended',
  CANCELLED: 'cancelled'
} as const;
export type DelegationStatus = (typeof DELEGATION_STATUS)[keyof typeof DELEGATION_STATUS];

// Mức đánh giá điểm ghé
export const VISIT_REVIEW_RATING = {
  GOOD: 'good',
  OK: 'ok',
  NEEDS_WORK: 'needs_work'
} as const;
export type VisitReviewRating = (typeof VISIT_REVIEW_RATING)[keyof typeof VISIT_REVIEW_RATING];

// Loại phiếu trả hàng / bảo hành
export const RETURN_KIND = {
  RETURN: 'return',
  WARRANTY: 'warranty'
} as const;
export type ReturnKind = (typeof RETURN_KIND)[keyof typeof RETURN_KIND];

// Trạng thái đơn giao hàng
export const DELIVERY_STATUS = {
  DELIVERING: 'delivering',
  FAILED: 'failed',
  DELIVERED: 'delivered',
  NOT_DELIVERED: 'not_delivered'
} as const;
export type DeliveryStatus = (typeof DELIVERY_STATUS)[keyof typeof DELIVERY_STATUS];

// Loại chiết khấu: số tiền cố định hoặc phần trăm
export const DISCOUNT_TYPE = { FIXED: 'fixed', PERCENT: 'percent' } as const;
export type DiscountType = (typeof DISCOUNT_TYPE)[keyof typeof DISCOUNT_TYPE];

// Trạng thái đơn hàng bên POS
export const POS_ORDER_STATUS = {
  DRAFT: 'draft',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  UNDELIVERABLE: 'undeliverable'
} as const;
export type PosOrderStatus = (typeof POS_ORDER_STATUS)[keyof typeof POS_ORDER_STATUS];

// Trạng thái phiếu trả hàng / bảo hành
export const RETURN_STATUS = {
  PENDING: 'pending',
  PROCESSED: 'processed',
  REJECTED: 'rejected'
} as const;
export type ReturnStatus = (typeof RETURN_STATUS)[keyof typeof RETURN_STATUS];

// Trạng thái nhiệm vụ và từng việc của người nhận
export const MISSION_STATUS = {
  TODO: 'todo', // chưa làm
  OVERDUE: 'overdue', // quá hạn
  DONE: 'done', // hoàn thành
  FAILED: 'failed', // không hoàn thành
  CANCELLED: 'cancelled' // đã huỷ
} as const;
export type MissionStatus = (typeof MISSION_STATUS)[keyof typeof MISSION_STATUS];

// Trạng thái của một nhiệm vụ (dòng danh sách "Theo nhiệm vụ")
export const MISSION_TASK_STATUS = {
  COMPLETED: 'completed', // hoàn thành
  INCOMPLETE: 'incomplete', // chưa hoàn thành
  CANCELLED: 'cancelled' // đã huỷ
} as const;
export type MissionTaskStatus = (typeof MISSION_TASK_STATUS)[keyof typeof MISSION_TASK_STATUS];
