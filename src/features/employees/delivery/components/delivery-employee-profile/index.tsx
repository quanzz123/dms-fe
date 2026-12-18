import { EMPLOYEE_STATUS } from '@/features/employees/shared/constants';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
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
import {
  activateDeliveryEmployeeMutation,
  deactivateDeliveryEmployeeMutation
} from '../../api/mutations';
import { deliveryEmployeeByIdOptions } from '../../api/queries';
import { InfoTab } from './tabs';

interface DeliveryEmployeeProfilePanelProps {
  employeeId: string;
}

// Hồ sơ nhân viên giao hàng, mở ngay dưới dòng của bảng nhân viên
export function DeliveryEmployeeProfilePanel({ employeeId }: DeliveryEmployeeProfilePanelProps) {
  const {
    data: employee,
    isPending,
    isError,
    refetch
  } = useQuery(deliveryEmployeeByIdOptions(employeeId));

  const activateMutation = useMutation(activateDeliveryEmployeeMutation);
  const deactivateMutation = useMutation(deactivateDeliveryEmployeeMutation);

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
        message={`Không thể tải nhân viên #${employeeId}`}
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
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
