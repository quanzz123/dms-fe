import { createFileRoute } from '@tanstack/react-router';
import PageContainer from '@/components/layout/page-container';
import { DeliveryEmployeesTable } from '@/features/employees/delivery/components/tables';
import { EmployeesSyncAction } from '@/features/employees/shared/components/employees-header-actions';

export const Route = createFileRoute('/_dashboard/employees/delivery')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: NV giao hàng' }] }),
  component: DeliveryEmployeesPage
});

function DeliveryEmployeesPage() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='NV giao hàng' pageAction={<EmployeesSyncAction />}>
        <DeliveryEmployeesTable />
      </PageContainer>
    </div>
  );
}
