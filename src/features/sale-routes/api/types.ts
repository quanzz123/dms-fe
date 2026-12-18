import type {
  GpsStatus,
  RouteEndKind,
  RouteRecurrence,
  RouteScheduleType,
  RouteStatus,
  StopStatus,
  VisitReviewRating
} from '@/constants';
import type { ExcelExportType, ExcelJobStatus } from '../constants';

export { VISIT_REVIEW_RATING } from '@/constants';
export type { GpsStatus, VisitReviewRating };
// ===== Response API danh sách tuyến (GET sale-routes) =====
export type ApiRouteStatus = RouteStatus;
export type ApiRouteEndKind = RouteEndKind;
export type ApiRouteScheduleType = RouteScheduleType;
export type ApiRouteRecurrence = RouteRecurrence;

export interface ApiRouteSchedule {
  type: ApiRouteScheduleType;
  recurrence: ApiRouteRecurrence | null;
  weekdays: number[] | null; // 1 (Thứ 2) - 7 (CN)
  monthDays: number[] | null;
}

export interface ApiRouteCounts {
  notVisited: number;
  visiting: number;
  visited: number;
  gpsException: number;
  skipped: number;
}

export interface ApiRouteProgress {
  done: number;
  total: number;
  percent: number;
}

export interface ApiRouteSale {
  id: number;
  fullName: string | null; // null khi tài khoản không còn
}

export interface ApiAbsentSale {
  userId: number;
  fullName: string;
  stopCount: number;
}

export interface SaleRouteListItem {
  id: number;
  routeDate: string; // YYYY-MM-DD
  name: string;
  sale: ApiRouteSale;
  absentSale: ApiAbsentSale | null; // nhân viên vắng được giao thay; null nếu không có
  status: ApiRouteStatus;
  endKind: ApiRouteEndKind | null;
  startedAt: string | null;
  endedAt: string | null;
  schedule: ApiRouteSchedule | null;
  visitedCount: number; // đã ghé + ngoại lệ GPS, luôn bằng progress.done
  skippedCount: number;
  counts: ApiRouteCounts;
  progress: ApiRouteProgress;
  pendingReasonCount: number; // số điểm hệ thống đóng 00:00 chưa có lý do
}

export interface ApiPaginationMeta {
  total: number;
  limit: number;
  offset: number;
}

export interface SaleRouteListResponse {
  items: SaleRouteListItem[];
  meta: ApiPaginationMeta;
}

// ===== Response API chi tiết tuyến (GET route-days/:id) =====
export type ApiStopStatus = StopStatus;

export interface CustomerLocation {
  latitude: number;
  longitude: number;
}

// Kết quả áp dụng vị trí check-in làm toạ độ khách hàng (POST admin/visits/:id/apply-location)
export interface ApplyVisitLocationResponse {
  location: CustomerLocation;
}

export interface ApiStopCustomer {
  posCustomerId: number;
  code: string;
  fullName: string;
  phoneNumber: string | null;
  fullAddress: string | null;
  status: string;
  debt: number;
  location: CustomerLocation | null;
}

export interface VisitPhoto {
  mediaId: number;
  url: string;
  capturedAt?: string; // giả định: ISO datetime, hiển thị giờ chụp trên ảnh
}

export interface VisitCheckInLocation {
  latitude: number;
  longitude: number;
  accuracyM: number | null; // sai số GPS (mét), null khi không có
  mapUrl: string;
}

// Kết quả của lượt ghé (vd: 'visit_later' - Hẹn lần sau)
export interface VisitResult {
  code: string;
  name: string;
  note: string | null;
}

// Ngoại lệ của lượt ghé (vd: 'cannot_enter' - Không vào được)
export interface VisitException {
  code: string;
  name: string;
  note: string | null;
}

// Đơn hàng tạo trong lượt ghé
export interface VisitOrder {
  code: string;
  posInvoiceId: number;
  total: number;
  createdAt: string;
}

export interface SaleRouteStopVisit {
  id: number;
  note?: string;
  result: VisitResult | null;
  exception: VisitException | null;
  checkIn: VisitCheckInLocation;
  checkInAt: string;
  checkOut: VisitCheckInLocation | null;
  checkOutAt: string | null;
  distanceM: number;
  gpsStatus: GpsStatus;
  review: VisitReview | null;
  photos: VisitPhoto[];
}

export interface StopReason {
  code: string;
  name: string;
  note: string | null;
}

export interface SaleRouteStop {
  id: number;
  position: number; // thứ tự điểm ghé, bắt đầu từ 1
  posCustomerId: number;
  status: ApiStopStatus;
  customer: ApiStopCustomer;
  reason: StopReason | null; // lý do không ghé / ngoại lệ
  reasonPending: boolean; // hệ thống đóng 00:00 và Sale chưa bổ sung lý do
  addedDuringDay: boolean; // điểm phát sinh trong ngày
  skippedAt: string | null;
  visit: SaleRouteStopVisit | null;
  orders?: VisitOrder[]; // đơn hàng tạo tại điểm này
}

export interface SaleRouteDetail extends SaleRouteListItem {
  sourceRouteId: number | null; // tuyến mẫu
  orderedVisitCount: number;
  orderCount?: number; // tổng số đơn hàng tạo trong tuyến
  reviewedCount: number;
  stops: SaleRouteStop[];
  mapLinks: unknown[]; // chưa rõ cấu trúc
}

export interface SalesRouteFilters {
  limit?: number;
  offset?: number;
  search?: string;
  status?: ApiRouteStatus;
  date?: string;
  from?: string; // YYYY-MM-DD, dùng cùng `to`, tối đa 31 ngày, không dùng cùng `date`
  to?: string;
  saleUserId?: string;
  orderBy?: string; // `routeDate.asc` | `routeDate.desc`; không gửi thì server mặc định `routeDate.desc`
}

export type SaleRouteSummaryFilters = Omit<SalesRouteFilters, 'limit' | 'offset' | 'orderBy'>;

// Xuất Excel tuyến đi (POST admin/excel/route-days, GET admin/excel/jobs/:jobId)
export interface ExportRouteDaysPayload {
  type: ExcelExportType;
  search?: string;
  date?: string;
  from?: string;
  to?: string;
  saleUserId?: number;
  status?: ApiRouteStatus;
}

export interface ExportRouteDaysResponse {
  jobId: string;
  type: ExcelExportType;
  status: ExcelJobStatus;
  from: string;
  to: string;
}

export interface ExcelJob {
  jobId: string;
  type: string; // ví dụ 'route.detail'
  status: ExcelJobStatus;
  params?: { from?: string; to?: string };
  progress?: number; // số dòng đã ghi (khi processing)
  estimatedRows?: number;
  rowCount?: number; // khi done
  fileName?: string; // khi done
  fileUrl?: string; // khi done, file giữ 3 ngày
  expiresAt?: string;
  createdAt?: string;
  errorCode?: string; // khi failed
  errorMessage?: string;
}

// Tổng quan tuyến đi (GET admin/route-days/summary)
export interface SaleRouteSummary {
  from: string;
  to: string;
  totalSaleCount: number;
  saleCount: number;
  routeDayCount: number;
  stopCount: number;
  visitedCount: number;
  skippedCount: number;
  gpsExceptionCount: number;
}

// Nhân viên Sale cho bộ lọc (GET users?role=sale)
export interface SaleEmployeeOption {
  id: number;
  fullName: string;
}

export interface SaleEmployeeListResponse {
  items: SaleEmployeeOption[];
  meta?: { total: number; offset: number; limit: number };
}

// Nhãn đánh giá lượt ghé (GET admin/visits/review-labels)
export interface VisitReviewLabel {
  code: string;
  name: string;
  requiresNote: boolean; // true: chọn nhãn này thì bắt buộc nhập nhận xét
}

export interface VisitReviewLabelsResponse {
  items: VisitReviewLabel[];
}

// ===== Đánh giá điểm ghé (PUT admin/visits/:id/review) =====
export interface ReviewVisitPayload {
  rating: VisitReviewRating;
  labelCodes: string[];
  note: string;
}

export interface VisitReview {
  rating: VisitReviewRating;
  labels: Pick<VisitReviewLabel, 'code' | 'name'>[];
  note: string;
  reviewedBy: {
    id: number;
    fullName: string;
  };
  reviewedAt: string;
}
