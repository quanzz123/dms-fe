import { createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import PageContainer from '@/components/layout/page-container';
import { DeliveryListing } from '@/features/delivery/components/delivery-listing';
import { deliverySearchSchema } from '@/features/delivery/schemas/search';

export const Route = createFileRoute('/_dashboard/delivery/')({
  validateSearch: zodValidator(deliverySearchSchema),
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Giao hàng' }] }),
  component: DeliveryPage
});

function DeliveryPage() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='Giao hàng' pageDescription=''>
        <DeliveryListing />
      </PageContainer>
    </div>
  );
}
