import { createFileRoute } from '@tanstack/react-router';
import PageContainer from '@/components/layout/page-container';
import { SystemLogTable } from '@/features/notifications/components/system-log-table';

export const Route = createFileRoute('/_dashboard/notifications/system')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Nhật ký hệ thống' }] }),
  component: SystemLogRoute
});

function SystemLogRoute() {
  const search = Route.useSearch();
  return (
    <PageContainer pageTitle='Nhật ký hệ thống'>
      <SystemLogTable search={search} />
    </PageContainer>
  );
}
