import { Outlet, createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import { notificationsSearchSchema } from '@/features/notifications/schemas/search';

// Khung chung của hai trang thông báo (mục con trên sidebar): dùng chung bộ search params
export const Route = createFileRoute('/_dashboard/notifications')({
  validateSearch: zodValidator(notificationsSearchSchema),
  component: Outlet
});
