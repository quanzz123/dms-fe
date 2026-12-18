import { createFileRoute } from '@tanstack/react-router';
import { AnnouncementsPage } from '@/features/notifications/components/announcements-page';

export const Route = createFileRoute('/_dashboard/notifications/announcements')({
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Thông báo nội bộ' }] }),
  component: AnnouncementsRoute
});

function AnnouncementsRoute() {
  const search = Route.useSearch();
  return <AnnouncementsPage search={search} />;
}
