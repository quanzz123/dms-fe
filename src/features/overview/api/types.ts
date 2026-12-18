import type { DashboardPeriod } from '../constants';

// GET /admin/dashboard (dms-api docs/features/dashboard-api.md). Mỗi phần là { data, error }:
// đúng một trong hai khác null; riêng saleProgress ở màn Tháng / Năm thì cả hai đều null.

export interface DashboardPartError {
  code: string;
  message: string;
}

export interface DashboardPart<T> {
  data: T | null;
  error: DashboardPartError | null;
}

export interface DashboardPeriodInfo {
  kind: DashboardPeriod;
  date: string;
  from: string;
  // Ngày cuối được tính: hết kỳ, hoặc hôm nay khi kỳ đang chạy
  to: string;
  periodEnd: string;
  today: string;
  previousFrom: string;
  previousTo: string;
  // Phần thời gian đã qua của kỳ (0–100); null ở màn Ngày
  expectedPercent: number | null;
}

export interface DashboardPerson {
  id: number;
  fullName: string | null;
}

export interface DashboardRouteCounts {
  routeDayCount: number;
  startedCount: number;
  notStartedCount: number;
  inProgressCount: number;
  endedCount: number;
  endedByKind: { completed: number; bySale: number; bySystem: number };
  saleWithRouteCount: number;
}

export interface DashboardRoutes extends DashboardRouteCounts {
  activeSaleCount: number;
  saleWithoutRouteCount: number | null;
  previous: DashboardRouteCounts;
}

export interface DashboardStopCounts {
  stopCount: number;
  visitedCount: number;
  gpsExceptionCount: number;
  skippedCount: number;
  pendingCount: number;
  progressPercent: number | null;
}

export interface DashboardVisitPoint {
  // Giờ `06`–`21` (màn Ngày), `YYYY-MM-DD` (màn Tháng), `YYYY-MM` (màn Năm)
  bucket: string;
  planned: number;
  visited: number;
  cumulative: number;
}

export interface DashboardVisits extends DashboardStopCounts {
  series: DashboardVisitPoint[];
  previous: DashboardStopCounts;
}

export interface DashboardSaleProgress {
  routeDayId: number;
  sale: DashboardPerson;
  name: string;
  status: string;
  endKind: string | null;
  startedAt: string | null;
  endedAt: string | null;
  stopCount: number;
  visitedCount: number;
  gpsExceptionCount: number;
  skippedCount: number;
  progressPercent: number | null;
  // Đơn Sale lên trong các lượt ghé của tuyến (DMS, mọi trạng thái bên POS)
  orderCount: number;
  // null khi POS lỗi
  revenue: number | null;
  completedOrderCount: number | null;
}

export interface DashboardRevenueTotals {
  revenue: number;
  salesRevenue: number;
  returnsValue: number;
  returnOrderCount: number;
  nonRevenueValue: number;
  completedOrderCount: number;
  newCustomers: number;
}

export const SALE_TARGET_STATUS = {
  NO_TARGET: 'no_target',
  BEHIND: 'behind',
  ON_TRACK: 'on_track'
} as const;
export type SaleTargetStatus = (typeof SALE_TARGET_STATUS)[keyof typeof SALE_TARGET_STATUS];

export interface DashboardRevenueSale {
  saleUserId: number;
  fullName: string;
  userStatus: string;
  revenue: number;
  completedOrderCount: number;
  newCustomers: number;
  target: number | null;
  achievedPercent: number | null;
  status: SaleTargetStatus;
}

export interface DashboardRevenuePoint {
  bucket: string;
  // null với ngày / tháng chưa tới
  revenue: number | null;
  cumulative: number | null;
  targetCumulative: number | null;
}

export interface DashboardRevenue extends DashboardRevenueTotals {
  target: number | null;
  achievedPercent: number | null;
  expectedPercent: number | null;
  bySale: DashboardRevenueSale[];
  series: DashboardRevenuePoint[];
  previous: DashboardRevenueTotals;
}

export interface DashboardDeliveryCounts {
  deliveredCount: number;
  failedAttemptCount: number;
  // 0–1; null khi chưa có lần giao nào
  successRate: number | null;
}

export interface DashboardDeliveries extends DashboardDeliveryCounts {
  deliveredByAdminCount: number;
  deliveringNow: number;
  failedNow: number;
  // null khi POS lỗi
  waitingCount: number | null;
  failureReasons: { code: string | null; name: string | null; count: number }[];
  topDrivers: (DashboardDeliveryCounts & { driver: DashboardPerson })[];
  previous: DashboardDeliveryCounts;
}

export interface DashboardVisitQuality {
  visitCount: number;
  reviewedCount: number;
  unreviewedCount: number;
  // 0–100
  gpsExceptionRate: number | null;
  ratings: { good: number; ok: number; needsWork: number };
  topLabels: { code: string; name: string | null; count: number }[];
  topSkippingSales: { sale: DashboardPerson; skippedCount: number }[];
}

export interface DashboardReturnStatusCounts {
  pending: number;
  processed: number;
  rejected: number;
  total: number;
}

export interface DashboardReturns {
  return: DashboardReturnStatusCounts;
  warranty: DashboardReturnStatusCounts;
  total: number;
  previousTotal: number;
}

export interface DashboardAttention {
  pendingReturns: {
    count: number;
    samples: {
      id: number;
      code: string;
      type: string;
      customerName: string | null;
      createdAt: string;
    }[];
  };
  skippedWithoutReason: {
    count: number;
    samples: { sale: DashboardPerson; stops: number; routeDays: number }[];
  };
  unreviewedVisits: { count: number };
  salesWithoutTarget: {
    count: number;
    month: string;
    samples: { id: number; fullName: string }[];
  };
  overdueTasks: {
    count: number;
    samples: {
      id: number;
      taskId: number;
      title: string;
      dueAt: string;
      assignee: DashboardPerson;
    }[];
  };
  activeDelegations: {
    count: number;
    samples: {
      id: number;
      absentUser: DashboardPerson;
      substituteUser: DashboardPerson;
      fromDate: string;
      toDate: string;
    }[];
  };
  waitingDeliveries: { count: number | null };
}

export interface Dashboard {
  period: DashboardPeriodInfo;
  routes: DashboardPart<DashboardRoutes>;
  visits: DashboardPart<DashboardVisits>;
  saleProgress: DashboardPart<{ items: DashboardSaleProgress[] }>;
  revenue: DashboardPart<DashboardRevenue>;
  deliveries: DashboardPart<DashboardDeliveries>;
  visitQuality: DashboardPart<DashboardVisitQuality>;
  returns: DashboardPart<DashboardReturns>;
  attention: DashboardPart<DashboardAttention>;
}

export interface DashboardFilters {
  period: DashboardPeriod;
  date?: string;
  // Chỉ gửi khi period là day
  compareDate?: string;
}
