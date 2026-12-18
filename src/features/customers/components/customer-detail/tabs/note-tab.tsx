import { useState } from 'react';
import type { PaginationState } from '@tanstack/react-table';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  hideCustomerNoteMutation,
  pinCustomerNoteMutation,
  showCustomerNoteMutation,
  unpinCustomerNoteMutation
} from '../../../api/mutations';
import { customerNotesOptions } from '../../../api/queries';
import type { CustomerNote } from '../../../api/types';
import { NoteTable } from './note/note-table';

export function NoteTab({ customerId }: { customerId: string }) {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 20 });

  // Thao tác đang chờ xác nhận (ghim / bỏ ghim, ẩn / hiện)
  const [target, setTarget] = useState<NoteActionTarget | null>(null);

  const closeOnSuccess = (message: string) => () => {
    toast.success(message);
    setTarget(null);
  };
  const toastError = (fallback: string) => (error: unknown) =>
    toast.error(getApiErrorMessage(error, fallback));

  const pinMutation = useMutation({
    ...pinCustomerNoteMutation,
    onSuccess: closeOnSuccess('Đã ghim note'),
    onError: toastError('Không thể ghim note')
  });
  const unpinMutation = useMutation({
    ...unpinCustomerNoteMutation,
    onSuccess: closeOnSuccess('Đã bỏ ghim note'),
    onError: toastError('Không thể bỏ ghim note')
  });
  const hideMutation = useMutation({
    ...hideCustomerNoteMutation,
    onSuccess: closeOnSuccess('Đã ẩn note'),
    onError: toastError('Không thể ẩn note')
  });
  const showMutation = useMutation({
    ...showCustomerNoteMutation,
    onSuccess: closeOnSuccess('Đã hiện note'),
    onError: toastError('Không thể hiện note')
  });

  const confirmAction = () => {
    if (!target) return;
    const { kind, note } = target;
    if (kind === 'pin') (note.isPinned ? unpinMutation : pinMutation).mutate(note.id);
    else (note.isHidden ? showMutation : hideMutation).mutate(note.id);
  };
  const isActionPending =
    pinMutation.isPending ||
    unpinMutation.isPending ||
    hideMutation.isPending ||
    showMutation.isPending;
  const dialog = target ? getActionDialog(target) : null;

  const notesQuery = useQuery(
    customerNotesOptions(customerId, {
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize
    })
  );

  if (notesQuery.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='size-6 text-destructive' aria-hidden='true' />
        <p className='font-medium'>Không thể tải danh sách note</p>
        <Button variant='outline' size='sm' onClick={() => notesQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <>
      <NoteTable
        data={
          notesQuery.data ?? {
            items: [],
            meta: { total: 0, offset: 0, limit: pagination.pageSize }
          }
        }
        isLoading={notesQuery.isPending}
        pagination={pagination}
        onPaginationChange={setPagination}
        onTogglePinned={(note) => setTarget({ kind: 'pin', note })}
        onToggleHidden={(note) => setTarget({ kind: 'hide', note })}
      />
      <AlertModal
        isOpen={target !== null}
        onClose={() => setTarget(null)}
        onConfirm={confirmAction}
        loading={isActionPending}
        title={dialog?.title}
        description={dialog?.description}
        confirmLabel={dialog?.confirmLabel}
        confirmVariant='default'
      />
    </>
  );
}

type NoteActionTarget = { kind: 'pin' | 'hide'; note: CustomerNote };

function getActionDialog({ kind, note }: NoteActionTarget) {
  if (kind === 'pin') {
    return note.isPinned
      ? {
          title: 'Bỏ ghim note?',
          description: 'Note này sẽ không còn được ghim.',
          confirmLabel: 'Bỏ ghim'
        }
      : {
          title: 'Ghim note?',
          description: 'Note này sẽ được ghim lên đầu danh sách.',
          confirmLabel: 'Ghim'
        };
  }
  return note.isHidden
    ? { title: 'Hiện note?', description: 'Note này sẽ được hiển thị lại.', confirmLabel: 'Hiện' }
    : { title: 'Ẩn note?', description: 'Note này sẽ bị ẩn khỏi danh sách.', confirmLabel: 'Ẩn' };
}
