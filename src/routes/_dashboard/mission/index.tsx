import { createFileRoute, redirect } from '@tanstack/react-router';

// Link cũ /mission?tab=... (trước khi tách tab ra sidebar) chuyển sang trang con tương ứng, giữ bộ lọc
export const Route = createFileRoute('/_dashboard/mission/')({
  beforeLoad: ({ search }) => {
    // Bỏ `tab` khỏi URL, giữ các bộ lọc còn lại
    const { tab, ...rest } = search as typeof search & { tab?: string };
    throw redirect({
      to: tab === 'by_mission' ? '/mission/by-mission' : '/mission/by-person',
      search: rest,
      replace: true
    });
  }
});
