import { createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import PageContainer from '@/components/layout/page-container';
import { ReturnWarrantyListing } from '@/features/return-warranty/components/return-warranty-listing';
import { returnSearchSchema } from '@/features/return-warranty/schemas/search';

export const Route = createFileRoute('/_dashboard/return/')({
  validateSearch: zodValidator(returnSearchSchema),
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Trả hàng/BH' }] }),
  component: ReturnWarrantyPage
});

function ReturnWarrantyPage() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='Yêu cầu trả hàng / bảo hành' pageDescription=''>
        <ReturnWarrantyListing />
      </PageContainer>
    </div>
  );
}
