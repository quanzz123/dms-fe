import { Outlet, createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import { missionSearchSchema } from '@/features/mission/schemas/search';

// Khung chung của hai trang nhiệm vụ (mục con trên sidebar): dùng chung bộ search params
export const Route = createFileRoute('/_dashboard/mission')({
  validateSearch: zodValidator(missionSearchSchema),
  component: Outlet
});
