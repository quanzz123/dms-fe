import type { Column, ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { type RowAction, RowActionsMenu } from '@/components/row-actions-menu';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import type { CustomerNote } from '../../../../api/types';
import { formatDateTime } from '@/shared/utils';

interface CustomerNoteColumnsOptions {
  onTogglePinned?: (note: CustomerNote) => void;
  onToggleHidden?: (note: CustomerNote) => void;
}

// Dòng bị ẩn được tô mờ xám (riêng cột thao tác giữ nguyên để còn bấm "Hiện")
const dimmed = (note: CustomerNote) => note.isHidden && 'text-muted-foreground text-sm opacity-60';

const header = (title: string, className?: string) =>
  function NoteColumnHeader({ column }: { column: Column<CustomerNote, unknown> }) {
    return <DataTableColumnHeader column={column} title={title} className={cn(className)} />;
  };

export function getCustomerNoteColumns({
  onTogglePinned,
  onToggleHidden
}: CustomerNoteColumnsOptions = {}): ColumnDef<CustomerNote>[] {
  return [
    {
      id: 'isPinned',
      accessorKey: 'isPinned',
      enableSorting: false,
      header: header(''),
      cell: ({ row }) => {
        const { isPinned, isHidden } = row.original;
        return (
          <div className={cn('flex flex-col justify-center', 'items-start gap-1')}>
            {isHidden && (
              <Badge variant='secondary' className='bg-muted text-muted-foreground text-sm'>
                Đã ẩn
              </Badge>
            )}
            {isPinned ? (
              <Icons.pinFilled
                className={cn('size-6 fill-current text-amber-700', dimmed(row.original))}
                aria-label='Đã ghim'
              />
            ) : (
              !isHidden && <span className='text-muted-foreground text-sm'>—</span>
            )}
          </div>
        );
      }
    },
    {
      id: 'content',
      accessorKey: 'content',
      enableSorting: false,
      header: header('Nội dung'),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[320px] max-w-[560px]')}>
          <span
            className={cn(
              'whitespace-normal break-words font-normal text-foreground',
              dimmed(row.original)
            )}
          >
            {row.original.content}
          </span>
        </div>
      )
    },
    {
      id: 'author',
      enableSorting: false,
      header: header('Người tạo'),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[160px]')}>
          <span className={cn('font-normal text-foreground', dimmed(row.original))}>
            {row.original.author.fullName}
          </span>
        </div>
      )
    },
    {
      id: 'createdAt',
      accessorKey: 'createdAt',
      enableSorting: false,
      header: header('Ngày tạo'),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <span className={cn('font-normal text-foreground', dimmed(row.original))}>
            {formatDateTime(row.original.createdAt)}
          </span>
        </div>
      )
    },
    {
      id: 'actions',
      enableSorting: false,
      header: header('Thao tác', 'text-center'),
      cell: ({ row }) => {
        const note = row.original;
        const actions: RowAction[] = [];
        if (note.canEdit) {
          // Note bị ẩn chỉ còn thao tác "Hiện"
          if (!note.isHidden && onTogglePinned) {
            actions.push({
              label: note.isPinned ? 'Bỏ ghim' : 'Ghim',
              icon: Icons.pinFilled,
              onSelect: () => onTogglePinned(note)
            });
          }
          if (onToggleHidden) {
            actions.push({
              label: note.isHidden ? 'Hiện' : 'Ẩn',
              icon: note.isHidden ? Icons.eye : Icons.eyeOff,
              onSelect: () => onToggleHidden(note)
            });
          }
        }
        return (
          <div className='flex justify-center'>
            <RowActionsMenu actions={actions} label='Thao tác với note' />
          </div>
        );
      }
    }
  ];
}
