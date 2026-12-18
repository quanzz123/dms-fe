import { useCallback, useState } from 'react';
import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import type { NotificationsSearch } from '../schemas/search';
import { AnnouncementFormDialog } from './announcement-form-dialog';
import { AnnouncementStats } from './announcement-stats';
import { AnnouncementsTable } from './announcements-table';

type DialogState = { open: false } | { open: true; id?: number };

// Trang Thông báo nội bộ (/notifications/announcements): số liệu, danh sách và dialog soạn / sửa
export function AnnouncementsPage({ search }: { search: NotificationsSearch }) {
  const [dialog, setDialog] = useState<DialogState>({ open: false });
  const openCreate = useCallback(() => setDialog({ open: true }), []);
  const openEdit = useCallback((id: number) => setDialog({ open: true, id }), []);

  return (
    <PageContainer
      pageTitle='Thông báo nội bộ'
      pageAction={
        <Button onClick={openCreate}>
          <Icons.megaphone className='size-4' aria-hidden='true' />
          Soạn thông báo
        </Button>
      }
    >
      <div className='flex flex-1 flex-col gap-4'>
        <AnnouncementStats />
        <AnnouncementsTable search={search} onEdit={openEdit} onCreate={openCreate} />
      </div>

      <AnnouncementFormDialog
        open={dialog.open}
        announcementId={dialog.open ? dialog.id : undefined}
        onOpenChange={(open) => {
          if (!open) setDialog({ open: false });
        }}
      />
    </PageContainer>
  );
}
