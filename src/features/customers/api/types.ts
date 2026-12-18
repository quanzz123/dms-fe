import type { CustomerLocationAction, CustomerLocationSource, CustomerStatus } from '../constants';
import type { RouteRecurrence, RouteScheduleType, VisitReviewRating } from '@/constants';

// Phần meta phân trang dùng chung cho các response dạng danh sách
export interface PaginationMeta {
  total: number;
  offset: number;
  limit: number;
}

export interface SaleOption {
  id: number;
  fullName: string;
}

export interface ResponsibleSale {
  userId: number;
  posUserId: number;
  fullName: string;
}

export interface OverdueOrder {
  id: string;
  code: string;
  amount: number;
  time: string;
}

export interface CommittedRevenuePeriod {
  posPeriodId: number;
  name: string;
}

export interface CommittedRevenueGroup {
  posGroupId: number;
  name: string;
  minCommittedRevenue: number;
  maxCommittedRevenue: number;
  period: CommittedRevenuePeriod;
}

export interface Customer {
  posCustomerId: number;
  code: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  ward: string | null;
  district: string | null;
  province: string | null;
  fullAddress: string;
  status: CustomerStatus;
  debt: number;
  committedRevenueGroups: CommittedRevenueGroup[];
  debtLimit: number;
  debtLimitDays: number;
  debtLimitStartDate: string | null;
  responsibleSale: ResponsibleSale | null;
}

export interface CustomerLocationSetBy {
  id: number;
  fullName: string;
}

export interface CustomerLocation {
  latitude: number;
  longitude: number;
  mapUrl: string;
  source: string;
  sourceVisitId: number | null;
  setAt: string;
  setBy: CustomerLocationSetBy | null;
}

export interface CustomerOverdueInvoicesParams {
  limit?: number;
  offset?: number;
}

export interface CustomerOverdueInvoice {
  posInvoiceId: number;
  code: string | null;
  posBranchId: number | null;
  createdAt: string | null;
  total: number;
  remainingDebt: number;
  dueAt: string | null;
  creditDays: number | null;
  daysOverdue: number;
}

export type CustomerOverdueInvoicesResponse = {
  items: CustomerOverdueInvoice[];
  meta: PaginationMeta & {
    totalOverdueDebt: number;
  };
};

export interface CustomerLocationHistoryParams {
  limit?: number;
  offset?: number;
}

export interface CustomerLocationSnapshot {
  latitude: number;
  longitude: number;
  // null với dòng nhật ký cũ không ghi nguồn
  source: CustomerLocationSource | null;
  mapUrl: string;
}

export interface CustomerLocationHistoryItem {
  id: number;
  action: CustomerLocationAction;
  occurredAt: string;
  changedBy: CustomerLocationSetBy | null;
  visitId: number | null;
  before: CustomerLocationSnapshot | null;
  after: CustomerLocationSnapshot | null;
}

export type CustomerLocationHistoryResponse = {
  items: CustomerLocationHistoryItem[];
  meta: PaginationMeta;
};

export interface CustomerRoute {
  routeId: number;
  name: string;
  sale: SaleOption;
  scheduleType: RouteScheduleType;
  recurrence: RouteRecurrence | null;
  // 1 (Thứ 2) - 7 (CN), theo cùng quy ước với sale-routes
  weekdays: number[] | null;
  monthDays: number[] | null;
  // Dạng YYYY-MM-DD
  startsOn: string;
  endsOn: string | null;
  position: number;
  customerCount: number;
}

export type CustomerRoutesResponse = {
  items: CustomerRoute[];
};

export interface CustomerVisitsParams {
  limit?: number;
  offset?: number;
}

export interface CustomerVisitRoute {
  routeDayId: number;
  name: string;
}

export interface CustomerVisitResult {
  code: string;
  name: string;
}

export interface CustomerVisitReviewLabel {
  code: string;
  name: string;
}

export interface CustomerVisitReview {
  rating: VisitReviewRating;
  labels: CustomerVisitReviewLabel[];
  note: string | null;
  reviewedBy: { id: number; fullName: string };
  reviewedAt: string;
}

export interface CustomerVisit {
  id: number;
  // Ngày ghé, dạng YYYY-MM-DD
  date: string;
  checkInAt: string;
  sale: SaleOption;
  // null khi lượt ghé không thuộc tuyến nào hoặc chưa có kết quả
  route: CustomerVisitRoute | null;
  result: CustomerVisitResult | null;
  // null khi lượt ghé chưa được đánh giá
  review: CustomerVisitReview | null;
}

export type CustomerVisitsResponse = {
  items: CustomerVisit[];
  meta: PaginationMeta;
};

export interface CustomerNotesParams {
  limit?: number;
  offset?: number;
}

export interface CustomerNoteAuthor {
  id: number;
  fullName: string;
}

export interface CustomerNote {
  id: number;
  posCustomerId: number;
  content: string;
  isPinned: boolean;
  isHidden: boolean;
  author: CustomerNoteAuthor;
  // Người dùng hiện tại có quyền sửa ghi chú này
  canEdit: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CustomerNotesResponse = {
  items: CustomerNote[];
  meta: PaginationMeta;
};

export interface CustomerDetail extends Customer {
  location: CustomerLocation | null;
}

export interface CustomerFilterPrams {
  search?: string;
  saleUserId?: number;
  area?: string[];
  // Gửi lặp param, tối đa 20 nhóm: committedGroupId=5&committedGroupId=7
  committedGroupId?: number[];
  // Gửi lặp param: orderBy=debt.asc&orderBy=debtLimit.desc
  orderBy?: string[];
  page?: number;
  pageSize?: number;
}

export type CustomersResponse = {
  items: Customer[];
  meta: PaginationMeta;
};

export interface CommittedRevenueGroupOption {
  posGroupId: number;
  name: string;
}

export interface CommittedRevenueGroupsParams {
  limit?: number;
  offset?: number;
}

export type CommittedRevenueGroupsResponse = {
  items: CommittedRevenueGroupOption[];
  meta: PaginationMeta;
};
