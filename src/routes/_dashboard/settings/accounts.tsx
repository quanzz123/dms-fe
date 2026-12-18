import { createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import PageContainer from '@/components/layout/page-container';
import { CmsAccountsTab } from '@/features/settings/cms-accounts';
import { CmsAccountCreateButton } from '@/features/settings/cms-accounts/components/cms-account-create-button';
import { cmsAccountsSearchSchema } from '@/features/settings/schemas/search';

export const Route = createFileRoute('/_dashboard/settings/accounts')({
  validateSearch: zodValidator(cmsAccountsSearchSchema),
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Tài khoản' }] }),
  component: SettingsAccountsRoute
});

function SettingsAccountsRoute() {
  return (
    <div className='flex flex-1 flex-col'>
      <PageContainer pageTitle='Tài khoản' pageAction={<CmsAccountCreateButton />}>
        <CmsAccountsTab />
      </PageContainer>
    </div>
  );
}
