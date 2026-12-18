import { createFileRoute, redirect } from '@tanstack/react-router';

// Link cũ /employees?tab=... (trước khi tách tab ra sidebar) chuyển sang trang con tương ứng, giữ bộ lọc
const LEGACY_TAB_PATH = {
  sales: '/employees/sales',
  delivery: '/employees/delivery',
  substitute: '/employees/substitute'
} as const;

export const Route = createFileRoute('/_dashboard/employees/')({
  beforeLoad: ({ search }) => {
    // Bỏ `tab` khỏi URL, giữ các bộ lọc còn lại
    const { tab, ...rest } = search as typeof search & { tab?: string };
    throw redirect({
      to: LEGACY_TAB_PATH[tab as keyof typeof LEGACY_TAB_PATH] ?? '/employees/sales',
      search: rest,
      replace: true
    });
  }
});
