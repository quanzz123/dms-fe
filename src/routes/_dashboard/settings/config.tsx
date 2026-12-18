import { createFileRoute } from '@tanstack/react-router';
import PageContainer from '@/components/layout/page-container';
import { ConfigTab } from '@/features/settings/config';

export const Route = createFileRoute('/_dashboard/settings/config')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Cấu hình' }] }),
  component: SettingsConfigRoute
});

function SettingsConfigRoute() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='Cấu hình'>
        <ConfigTab />
      </PageContainer>
    </div>
  );
}
