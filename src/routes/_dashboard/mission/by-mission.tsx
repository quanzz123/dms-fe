import { createFileRoute } from '@tanstack/react-router';
import PageContainer from '@/components/layout/page-container';
import { MissionCreateButton } from '@/features/mission/components/mission-create-button';
import { MissionTable } from '@/features/mission/components/mission-table';

export const Route = createFileRoute('/_dashboard/mission/by-mission')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Theo nhiệm vụ' }] }),
  component: MissionByMissionPage
});

function MissionByMissionPage() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='Theo nhiệm vụ' pageAction={<MissionCreateButton />}>
        <MissionTable />
      </PageContainer>
    </div>
  );
}
