export interface OperationConfig {
  radiusM: number;
  maxAccuracyM: number;
  retrySeconds: number;
  gpsWaitSeconds: number;
  autoCheckoutMinutes: number;
  shortVisitMinutes: number;
  routeDayCloseTime: string;
}

export type UpdateOperationConfigPayload = Pick<
  OperationConfig,
  'radiusM' | 'maxAccuracyM' | 'autoCheckoutMinutes' | 'routeDayCloseTime'
>;

export interface OperationConfigHistoryFilters {
  limit?: number;
  offset?: number;
}

export interface OperationConfigHistory {
  id: string;
  key: string;
  title: string;
  group: string;
  unit: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: string;
  changedBy: {
    id: number;
    name: string;
  } | null;
}

export interface OperationConfigHistoryListResponse {
  items: OperationConfigHistory[];
  meta: {
    total: number;
    offset: number;
    limit: number;
  };
}
