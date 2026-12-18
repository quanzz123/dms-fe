import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import KBar from '@/components/kbar';
import AppSidebar from '@/components/layout/app-sidebar';
import { AppLoadingScreen } from '@/components/layout/app-loading-screen';
import { InfoSidebar } from '@/components/layout/info-sidebar';
import { InfobarProvider } from '@/components/ui/infobar';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { getAccessToken } from '@/lib/api-client';

export const Route = createFileRoute('/_dashboard')({
  ssr: false,
  beforeLoad: () => {
    if (typeof window !== 'undefined' && !getAccessToken()) {
      throw redirect({
        to: '/auth/sign-in'
      });
    }
  },
  head: () => ({
    meta: [
      { title: 'Nhựt Tùng DMS' },
      {
        name: 'description',
        content: 'Hệ thống quản trị Nhựt Tùng DMS'
      },
      { name: 'robots', content: 'noindex, nofollow' }
    ]
  }),
  // Màn chờ toàn trang khi vào web (khung dashboard chỉ dựng trên trình duyệt, ssr: false)
  pendingComponent: AppLoadingScreen,
  component: DashboardLayout
});

function DashboardLayout() {
  return (
    <KBar>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className='bg-muted min-w-0 max-md:pt-12'>
          <SidebarTrigger className='bg-background fixed top-3 left-3 z-40 size-9 border shadow-sm md:hidden' />
          <InfobarProvider defaultOpen={false}>
            <Outlet />
            <InfoSidebar side='right' />
          </InfobarProvider>
        </SidebarInset>
      </SidebarProvider>
    </KBar>
  );
}
