import { createFileRoute } from '@tanstack/react-router';
import PageContainer from '@/components/layout/page-container';
import { MissionAssignmentTable } from '@/features/mission/components/mission-assignment-table';
import { MissionCreateButton } from '@/features/mission/components/mission-create-button';

export const Route = createFileRoute('/_dashboard/mission/by-person')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Từng việc' }] }),
  component: MissionByPersonPage
});

function MissionByPersonPage() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='Từng việc' pageAction={<MissionCreateButton />}>
        <MissionAssignmentTable />
      </PageContainer>
    </div>
  );
}
