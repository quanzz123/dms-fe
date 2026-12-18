import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import type { SalesEmployeeKpi } from '@/features/employees/sales/api/types';
import { SalesEmployeeKpiDialog } from '@/features/employees/sales/components/sales-employee-kpi-dialog';
import { TransferRouteDialog } from '@/features/employees/sales/components/transfer-route-dialog';
import {
  SalesEmployeesTable,
  type SelectedSalesRows
} from '@/features/employees/sales/components/sales-employees-tables';
import { EmployeesSyncAction } from '@/features/employees/shared/components/employees-header-actions';

export const Route = createFileRoute('/_dashboard/employees/sales')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: NV kinh doanh' }] }),
  component: SalesEmployeesPage
});

function SalesEmployeesPage() {
  // Giữ cả dòng được chọn (không chỉ id) để dialog có tên và mục tiêu hiện tại, kể cả khi chọn qua nhiều trang
  const [selectedRows, setSelectedRows] = useState<SelectedSalesRows>({});
  const [isKpiDialogOpen, setIsKpiDialogOpen] = useState(false);
  const [isTransferRouteOpen, setIsTransferRouteOpen] = useState(false);
  // Chế độ của dialog được chốt lúc mở: bỏ bớt người chọn xuống còn một thì vẫn ở chế độ hàng loạt, không reset form
  const [isBulkKpiDialog, setIsBulkKpiDialog] = useState(false);
  const selectedIds = Object.keys(selectedRows);
  const selectedNames = Object.values(selectedRows).map((employee) => employee.sale.fullName);

  // Chỉ chọn một nhân viên thì truyền cả nhân viên để form hiển thị sẵn mục tiêu hiện tại
  const singleSelectedEmployee = selectedIds.length === 1 ? Object.values(selectedRows)[0] : null;

  const handleSetTargets = () => {
    if (selectedIds.length === 0) {
      toast.info('Vui lòng chọn ít nhất một nhân viên');
      return;
    }
    setIsBulkKpiDialog(selectedIds.length > 1);
    setIsKpiDialogOpen(true);
  };

  // Chuyển tuyến đi từ một nhân viên mỗi lần: tick từ 2 người trở lên thì cảnh báo, không mở popup
  const handleTransferRoute = () => {
    if (selectedIds.length > 1) {
      toast.warning(
        `Đang chọn ${selectedIds.length} nhân viên. Chỉ chuyển tuyến được từ một nhân viên mỗi lần, vui lòng bỏ bớt cho còn một người`
      );
      return;
    }
    setIsTransferRouteOpen(true);
  };

  // Đặt mục tiêu từ nút trên một dòng: dùng state riêng để không làm mất các ô đã tick
  const [rowTargetEmployee, setRowTargetEmployee] = useState<SalesEmployeeKpi | null>(null);
  const handleSetEmployeeTarget = (employee: SalesEmployeeKpi) => {
    setRowTargetEmployee(employee);
    setIsKpiDialogOpen(true);
  };

  const handleKpiDialogOpenChange = (open: boolean) => {
    setIsKpiDialogOpen(open);
    if (!open) setRowTargetEmployee(null);
  };

  const handleRemoveSelectedEmployee = (id: string) => {
    setSelectedRows((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id))
    );
  };

  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='NV kinh doanh' pageAction={<EmployeesSyncAction />}>
        <SalesEmployeesTable
          selectedRows={selectedRows}
          onSelectedRowsChange={setSelectedRows}
          onSetTargets={handleSetTargets}
          onSetEmployeeTarget={handleSetEmployeeTarget}
          onTransferRoute={handleTransferRoute}
        />
      </PageContainer>
      <TransferRouteDialog
        open={isTransferRouteOpen}
        onOpenChange={setIsTransferRouteOpen}
        defaultFromUserId={singleSelectedEmployee?.sale.id}
        onSuccess={() => setSelectedRows({})}
      />
      <SalesEmployeeKpiDialog
        employee={rowTargetEmployee ?? (isBulkKpiDialog ? null : singleSelectedEmployee)}
        employeeIds={rowTargetEmployee ? [] : selectedIds}
        employeeNames={rowTargetEmployee ? [] : selectedNames}
        onRemoveEmployee={handleRemoveSelectedEmployee}
        open={isKpiDialogOpen}
        onOpenChange={handleKpiDialogOpenChange}
        onSuccess={() => {
          if (!rowTargetEmployee) setSelectedRows({});
        }}
      />
    </div>
  );
}
