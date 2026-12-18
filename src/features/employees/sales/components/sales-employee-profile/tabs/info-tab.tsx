import type { ReactNode } from 'react';
import {
  DetailInfoCell,
  DetailInfoGrid,
  DetailInfoLayout,
  DetailSection
} from '@/components/detail/detail-panel';
import { EmployeeStatusBadge } from '@/features/employees/shared/components/ui/employee-status-badge';
import { formatDateTime } from '@/shared/utils';
import type { SalesEmployee } from '../../../api/types';
import { EMPLOYEE_ROLE_LABEL } from '../../../constants';

// Tab Thông tin của nhân viên: các trường dạng lưới ô, nút thao tác tài khoản cuối tab
export function InfoTab({ employee, actions }: { employee: SalesEmployee; actions?: ReactNode }) {
  return (
    <DetailInfoLayout actions={actions}>
      <DetailSection>
        <DetailInfoGrid className='sm:grid-cols-3'>
          <DetailInfoCell label='Họ và tên'>{employee.fullName}</DetailInfoCell>
          <DetailInfoCell label='Số điện thoại'>{employee.phoneNumber}</DetailInfoCell>
          <DetailInfoCell label='Email'>{employee.email}</DetailInfoCell>
          <DetailInfoCell label='Vai trò'>{EMPLOYEE_ROLE_LABEL[employee.role]}</DetailInfoCell>
          <DetailInfoCell label='Lần đăng nhập cuối'>
            {formatDateTime(employee.lastLoginAt)}
          </DetailInfoCell>
          <DetailInfoCell label='Trạng thái'>
            <EmployeeStatusBadge status={employee.status} />
          </DetailInfoCell>
        </DetailInfoGrid>
      </DetailSection>
    </DetailInfoLayout>
  );
}
