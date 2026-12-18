import { createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import PageContainer from '@/components/layout/page-container';
import { OverviewPage } from '@/features/overview/components/overview-page';
import { overviewSearchSchema } from '@/features/overview/schemas/search';

export const Route = createFileRoute('/_dashboard/overview')({
  validateSearch: zodValidator(overviewSearchSchema),
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Tổng quan' }] }),
  component: OverviewRoute
});

function OverviewRoute() {
  const search = Route.useSearch();
  return (
    <PageContainer>
      <OverviewPage search={search} />
    </PageContainer>
  );
}
