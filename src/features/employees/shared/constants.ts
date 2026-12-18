export const EMPLOYEE_STATUS = { ACTIVE: 'active', INACTIVE: 'inactive' } as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUS)[keyof typeof EMPLOYEE_STATUS];

export const PERIOD_TYPE = { MONTH: 'month', QUARTER: 'quarter', YEAR: 'year' } as const;
export type PeriodType = (typeof PERIOD_TYPE)[keyof typeof PERIOD_TYPE];

// Mức đạt mục tiêu doanh thu của kỳ (query `achievement` của GET /users/sales)
export const KPI_ACHIEVEMENT = {
  NOT_REACHED: 'not_reached', // dưới 100%
  REACHED: 'reached', // đúng 100%
  EXCEEDED: 'exceeded', // trên 100%
  NO_TARGET: 'no_target' // chưa đặt KPI (achievedPercent là null)
} as const;
export type KpiAchievement = (typeof KPI_ACHIEVEMENT)[keyof typeof KPI_ACHIEVEMENT];

export const KPI_ACHIEVEMENT_LABEL: Record<KpiAchievement, string> = {
  [KPI_ACHIEVEMENT.NOT_REACHED]: 'Không đạt',
  [KPI_ACHIEVEMENT.REACHED]: 'Đạt',
  [KPI_ACHIEVEMENT.EXCEEDED]: 'Vượt chỉ tiêu',
  [KPI_ACHIEVEMENT.NO_TARGET]: 'Chưa đặt KPI'
};

// Nhãn bộ lọc tài khoản đã / chưa được cấp mật khẩu (query `hasPassword` của GET /users/sales)
export const HAS_PASSWORD_LABEL = { true: 'Đã cấp mật khẩu', false: 'Chưa cấp mật khẩu' } as const;

export const EMPLOYEE_STATUS_LABEL: Record<EmployeeStatus, string> = {
  [EMPLOYEE_STATUS.ACTIVE]: 'Hoạt động',
  [EMPLOYEE_STATUS.INACTIVE]: 'Ngừng hoạt động'
};
