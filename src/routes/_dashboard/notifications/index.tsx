import { createFileRoute, redirect } from '@tanstack/react-router';

// Link cũ /notifications?tab=... (trước khi tách tab ra sidebar) chuyển sang trang con tương ứng, giữ bộ lọc
export const Route = createFileRoute('/_dashboard/notifications/')({
  beforeLoad: ({ search }) => {
    // Bỏ `tab` khỏi URL, giữ các bộ lọc còn lại
    const { tab, ...rest } = search as typeof search & { tab?: string };
    throw redirect({
      to: tab === 'system' ? '/notifications/system' : '/notifications/announcements',
      search: rest,
      replace: true
    });
  }
});
