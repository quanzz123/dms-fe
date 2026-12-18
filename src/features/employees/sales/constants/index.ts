import { USER_ROLE } from '@/constants';
import type { EmployeeRole } from '../api/types';

export const EMPLOYEE_ROLE_LABEL: Record<EmployeeRole, string> = {
  [USER_ROLE.SALE]: 'Nhân viên kinh doanh'
};
