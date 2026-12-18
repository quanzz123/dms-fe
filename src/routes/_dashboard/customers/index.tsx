import { createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import PageContainer from '@/components/layout/page-container';
import { CustomerListing } from '@/features/customers/components/customer-listing';
import { customersSearchSchema } from '@/features/customers/schemas/search';

export const Route = createFileRoute('/_dashboard/customers/')({
  validateSearch: zodValidator(customersSearchSchema),
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Khách hàng' }] }),
  component: CustomersPage
});

function CustomersPage() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='Khách hàng' pageDescription=''>
        <CustomerListing />
      </PageContainer>
    </div>
  );
}
