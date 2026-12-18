import { EMPLOYEE_STATUS } from '@/features/employees/shared/constants';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DetailActions,
  DetailPanel,
  DetailPanelBody,
  DetailPanelError,
  DetailPanelSkeleton,
  DetailTabs
} from '@/components/detail/detail-panel';
import { EmployeeAccountActions } from '@/features/employees/shared/components/employee-account-actions';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  changeEmployeePasswordMutation,
  issueEmployeePasswordMutation
} from '@/features/employees/shared/api/mutations';
import { SubstituteDeliveryFormDialog } from '@/features/employees/substitute-delivery/components/substitute-delivery-form-dialog';
import {
  activateSalesEmployeeMutation,
  deactivateSalesEmployeeMutation
} from '../../api/mutations';
import { salesEmployeeByIdOptions } from '../../api/queries';
import { createDefaultToolbarFilter, type ToolbarFilter } from './kpi-toolbar';
import { InfoTab, KpiTab, ReviewTab, SubstituteTab } from './tabs';

interface SalesEmployeeProfilePanelProps {
  employeeId: string;
}

// Hồ sơ nhân viên kinh doanh, mở ngay dưới dòng của bảng nhân viên
export function SalesEmployeeProfilePanel({ employeeId }: SalesEmployeeProfilePanelProps) {
  // Bộ lọc của toolbar được giữ ở đây để mỗi tab nhớ trạng thái riêng khi chuyển tab
  const [kpiFilter, setKpiFilter] = useState<ToolbarFilter>(createDefaultToolbarFilter);
  const [isCreateSubstituteOpen, setIsCreateSubstituteOpen] = useState(false);

  const {
    data: employee,
    isPending,
    isError,
    refetch
  } = useQuery(salesEmployeeByIdOptions(employeeId));

  const activateMutation = useMutation(activateSalesEmployeeMutation);
  const deactivateMutation = useMutation(deactivateSalesEmployeeMutation);

  const changePasswordMutation = useMutation(changeEmployeePasswordMutation);

  const handleChangePassword = async (password: string) => {
    // Toast thành công/lỗi do ChangePasswordDialog hiển thị
    await changePasswordMutation.mutateAsync({ id: employeeId, values: { password } });
  };

  const issuePasswordMutation = useMutation(issueEmployeePasswordMutation);

  const handleIssuePassword = async () => {
    // Lỗi do EmployeeAccountActions hiển thị
    const { temporaryPassword } = await issuePasswordMutation.mutateAsync(employeeId);
    return temporaryPassword;
  };

  const handleToggleStatus = async () => {
    if (!employee) return;
    const willActivate = employee.status !== EMPLOYEE_STATUS.ACTIVE;
    try {
      await (willActivate ? activateMutation : deactivateMutation).mutateAsync(String(employee.id));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái tài khoản'));
      return;
    }
    toast.success(willActivate ? 'Đã kích hoạt tài khoản' : 'Đã khoá tài khoản');
  };

  if (isPending) return <DetailPanelSkeleton />;

  if (isError || !employee) {
    return (
      <DetailPanelError
        message={`Không tìm thấy nhân viên #${employeeId}`}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Hồ sơ nhân viên'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <InfoTab
                  employee={employee}
                  actions={
                    <EmployeeAccountActions
                      fullName={employee.fullName}
                      status={employee.status}
                      hasPassword={employee.hasPassword}
                      onChangePassword={handleChangePassword}
                      onIssuePassword={handleIssuePassword}
                      onToggleStatus={handleToggleStatus}
                    />
                  }
                />
              )
            },
            {
              value: 'kpi',
              label: 'KPI & mục tiêu',
              content: (
                <KpiTab employee={employee} filter={kpiFilter} onFilterChange={setKpiFilter} />
              )
            },
            { value: 'review', label: 'Đánh giá', content: <ReviewTab employee={employee} /> },
            {
              value: 'substitute',
              label: 'Giao thay',
              content: (
                <div className='space-y-4'>
                  <SubstituteTab employee={employee} />
                  {/* Nút thao tác ở cuối tab, canh phải */}
                  <DetailActions>
                    <Button type='button' onClick={() => setIsCreateSubstituteOpen(true)}>
                      <Icons.add aria-hidden='true' />
                      Tạo giao thay
                    </Button>
                  </DetailActions>
                </div>
              )
            }
          ]}
        />
      </DetailPanelBody>

      <SubstituteDeliveryFormDialog
        open={isCreateSubstituteOpen}
        onOpenChange={setIsCreateSubstituteOpen}
        defaultAbsentUser={{ id: employee.id, fullName: employee.fullName }}
      />
    </DetailPanel>
  );
}
