import { Outlet, createFileRoute } from '@tanstack/react-router';
import { zodValidator } from '@tanstack/zod-adapter';
import { employeesSearchSchema } from '@/features/employees/schemas/search';

// Khung chung của các trang nhân viên (mục con trên sidebar): dùng chung bộ search params
export const Route = createFileRoute('/_dashboard/employees')({
  validateSearch: zodValidator(employeesSearchSchema),
  component: Outlet
});
