import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { getAccessToken } from '@/lib/api-client';

export const Route = createFileRoute('/auth')({
  ssr: false,
  beforeLoad: () => {
    if (typeof window !== 'undefined' && getAccessToken()) {
      throw redirect({ to: '/overview' });
    }
  },
  component: AuthLayout
});

function AuthLayout() {
  return <Outlet />;
}
