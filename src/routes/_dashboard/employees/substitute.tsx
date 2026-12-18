import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { SubstituteDeliveriesTable } from '@/features/employees/substitute-delivery/components/substitute-deliveries-table';
import { SubstituteDeliveryFormDialog } from '@/features/employees/substitute-delivery/components/substitute-delivery-form-dialog';
import { SubstituteDeliveryToolbar } from '@/features/employees/substitute-delivery/components/substitute-delivery-toolbar';

export const Route = createFileRoute('/_dashboard/employees/substitute')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Giao thay' }] }),
  component: SubstituteDeliveriesPage
});

function SubstituteDeliveriesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer
        pageTitle='Giao thay'
        pageAction={
          <Button onClick={() => setIsDialogOpen(true)}>
            <Icons.add className='size-4' aria-hidden='true' />
            Tạo giao thay
          </Button>
        }
      >
        <SubstituteDeliveriesTable toolbar={<SubstituteDeliveryToolbar />} />
      </PageContainer>
      <SubstituteDeliveryFormDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </div>
  );
}
