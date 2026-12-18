import { createFileRoute, redirect } from '@tanstack/react-router';

// /settings cũ (trước khi tách thành mục con trên sidebar) chuyển về trang Cấu hình
export const Route = createFileRoute('/_dashboard/settings/')({
  beforeLoad: () => {
    throw redirect({ to: '/settings/config', replace: true });
  }
});
