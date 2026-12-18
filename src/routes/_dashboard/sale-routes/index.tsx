import { createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import PageContainer from '@/components/layout/page-container';
import { SaleRouteExportButton } from '@/features/sale-routes/components/sale-route-export-button';
import { SaleRoutesTable } from '@/features/sale-routes/components/sale-routes-table';
import { saleRoutesSearchSchema } from '@/features/sale-routes/schemas/search';

export const Route = createFileRoute('/_dashboard/sale-routes/')({
  validateSearch: zodValidator(saleRoutesSearchSchema),
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Tuyến đi của sale' }] }),
  component: SaleRoutesPage
});

function SaleRoutesPage() {
  return (
    <PageContainer pageTitle='Tuyến đi' pageAction={<SaleRouteExportButton />}>
      <SaleRoutesTable />
    </PageContainer>
  );
}
